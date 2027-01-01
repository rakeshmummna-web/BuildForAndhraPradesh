const express = require('express');
const Registration = require('../models/Registration');
const ProblemStatement = require('../models/ProblemStatement');
const {
  updateStatusZod,
  updateProblemStatementZod,
  emailSendZod,
} = require('../middleware/validation');
const {
  getEmailConfig,
  createTransporter,
  sendEmail,
  renderTemplate,
  buildHtmlEmail,
} = require('../utils/mailer');

const router = express.Router();

function requireAdminKey(req, res, next) {
  const configured = process.env.ADMIN_ACCESS_KEY || 'amaravati-admin-2026';
  const provided = req.headers['x-admin-key'] || req.query.adminKey;
  if (!provided || provided !== configured) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or missing organizer access key.',
    });
  }
  return next();
}

router.use(requireAdminKey);

// GET /api/admin/registrations - List & filter registrations
router.get('/registrations', async (req, res, next) => {
  try {
    const { campus, status, teamSize, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (campus && campus !== 'ALL') filter.campus = campus;
    if (status && status !== 'ALL') filter.status = status;
    if (teamSize && teamSize !== 'ALL') filter.teamSize = Number(teamSize);
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { registrationId: rx },
        { teamName: rx },
        { 'leader.fullName': rx },
        { 'leader.email': rx },
        { projectTitle: rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(200, Math.max(1, Number(limit) || 50));

    const [items, total, totals, byCampus, byStatus, bySize] = await Promise.all([
      Registration.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Registration.countDocuments(filter),
      Registration.aggregate([
        {
          $group: {
            _id: null,
            teams: { $sum: 1 },
            builders: { $sum: '$teamSize' },
          },
        },
      ]),
      Registration.aggregate([
        { $group: { _id: '$campus', teams: { $sum: 1 }, builders: { $sum: '$teamSize' } } },
        { $sort: { teams: -1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$teamSize', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return res.json({
      success: true,
      data: {
        items,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
        analytics: {
          totalTeams: totals[0]?.teams || 0,
          totalBuilders: totals[0]?.builders || 0,
          byCampus: byCampus.map((x) => ({ campus: x._id, teams: x.teams, builders: x.builders })),
          byStatus: byStatus.map((x) => ({ status: x._id, count: x.count })),
          bySize: bySize.map((x) => ({ teamSize: x._id, count: x.count })),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/registrations/:id - Update team status / phase / notes / roster details
router.patch('/registrations/:id', async (req, res, next) => {
  try {
    const parsed = updateStatusZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid update payload',
      });
    }

    const doc = await Registration.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const data = parsed.data;

    if (data.teamName !== undefined) {
      const normalized = data.teamName.toLowerCase().trim();
      const clash = await Registration.findOne({
        _id: { $ne: doc._id },
        teamNameNormalized: normalized,
      }).lean();
      if (clash) {
        return res.status(409).json({
          success: false,
          message: `Team "${data.teamName}" is already registered.`,
        });
      }
      doc.teamName = data.teamName;
      doc.teamNameNormalized = normalized;
    }

    if (data.campus !== undefined) {
      doc.campus = data.campus;
      doc.institutionName = data.campus;
    }

    if (data.status !== undefined) doc.status = data.status;
    if (data.currentPhase !== undefined) doc.currentPhase = data.currentPhase;
    if (data.notes !== undefined) doc.notes = data.notes;

    const nextLeader = data.leader
      ? {
          ...data.leader,
          email: data.leader.email.toLowerCase().trim(),
          role: data.leader.role || 'Team Lead',
        }
      : doc.leader.toObject
        ? doc.leader.toObject()
        : doc.leader;

    const nextMembers = data.members
      ? data.members.map((m) => ({
          ...m,
          email: m.email.toLowerCase().trim(),
          role: m.role || 'Member',
        }))
      : doc.members.map((m) => (m.toObject ? m.toObject() : m));

    const nextTeamSize = data.teamSize !== undefined ? data.teamSize : doc.teamSize;

    if (data.teamSize !== undefined || data.members !== undefined || data.leader !== undefined) {
      if (nextMembers.length !== nextTeamSize - 1) {
        return res.status(400).json({
          success: false,
          message: `Expected ${nextTeamSize - 1} additional member(s) for team size ${nextTeamSize}.`,
        });
      }

      const allEmails = [
        nextLeader.email.toLowerCase().trim(),
        ...nextMembers.map((m) => m.email.toLowerCase().trim()),
      ];
      if (new Set(allEmails).size !== allEmails.length) {
        return res.status(400).json({
          success: false,
          message: 'Each team member must have a unique email address.',
        });
      }

      const existingConflict = await Registration.findOne({
        _id: { $ne: doc._id },
        status: { $ne: 'Withdrawn' },
        $or: [{ 'leader.email': { $in: allEmails } }, { 'members.email': { $in: allEmails } }],
      }).lean();

      if (existingConflict) {
        const conflictEmails = [
          existingConflict.leader?.email,
          ...(existingConflict.members || []).map((m) => m.email),
        ]
          .filter(Boolean)
          .map((e) => e.toLowerCase());
        const hit = allEmails.find((e) => conflictEmails.includes(e));
        return res.status(409).json({
          success: false,
          message: `The email ${hit || 'entered'} is already registered under team "${existingConflict.teamName}" (${existingConflict.registrationId}).`,
        });
      }

      doc.teamSize = nextTeamSize;
      doc.leader = nextLeader;
      doc.members = nextMembers;
    }

    await doc.save();

    return res.json({ success: true, data: doc.toObject() });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/registrations/:id
router.delete('/registrations/:id', async (req, res, next) => {
  try {
    const deleted = await Registration.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    return res.json({ success: true, message: 'Registration deleted' });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/export - Export registrations as CSV
router.get('/export', async (_req, res, next) => {
  try {
    const rows = await Registration.find().sort({ createdAt: -1 }).lean();
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Registration ID',
      'Team Name',
      'Team Size',
      'Campus',
      'Institution',
      'Domain Spark',
      'Project Title',
      'Leader Name',
      'Leader Email',
      'Leader Phone',
      'Leader Campus',
      'Leader Year',
      'Leader Branch',
      'Status',
      'Phase',
      'Members',
      'Created At',
    ];
    const csvLines = [
      headers.map(esc).join(','),
      ...rows.map((r) =>
        [
          r.registrationId,
          r.teamName,
          r.teamSize,
          r.campus,
          r.institutionName,
          r.ideaDomain,
          r.projectTitle,
          r.leader?.fullName,
          r.leader?.email,
          r.leader?.phone,
          r.leader?.campus || r.campus,
          r.leader?.yearOfStudy,
          r.leader?.branch,
          r.status,
          `Phase ${r.currentPhase}`,
          (r.members || []).map((m) => `${m.fullName} (${m.email}, ${m.campus || r.campus})`).join(' | '),
          new Date(r.createdAt).toISOString(),
        ]
          .map(esc)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="build-for-andhra-pradesh-e1-teams.csv"');
    return res.send(csvLines.join('\n'));
  } catch (err) {
    return next(err);
  }
});

// ==================== PHASE-1 PROBLEM STATEMENTS ADMIN ====================

// GET /api/admin/problem-statements - List & filter Phase-1 submissions
router.get('/problem-statements', async (req, res, next) => {
  try {
    const { campus, reviewStatus, sdg, category, search, page = 1, limit = 400 } = req.query;
    const filter = {};

    if (campus && campus !== 'ALL') filter.campus = campus;
    if (reviewStatus && reviewStatus !== 'ALL') filter.reviewStatus = reviewStatus;
    if (sdg && sdg !== 'ALL') filter.sdgTheme = sdg;
    if (category && category !== 'ALL') filter.category = category;
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { registrationId: rx },
        { teamName: rx },
        { leaderName: rx },
        { leaderEmail: rx },
        { problemTitle: rx },
        { exactProblem: rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(500, Math.max(1, Number(limit) || 400));

    const [items, totalRegistered, totalSubmitted, byCampus, byReviewStatus, byCategory] = await Promise.all([
      ProblemStatement.find(filter)
        .sort({ submittedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Registration.countDocuments({ status: { $ne: 'Withdrawn' } }),
      ProblemStatement.countDocuments(),
      ProblemStatement.aggregate([
        { $group: { _id: '$campus', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ProblemStatement.aggregate([
        { $group: { _id: '$reviewStatus', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ProblemStatement.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.json({
      success: true,
      data: {
        items,
        analytics: {
          totalRegistered,
          totalSubmitted,
          pendingCount: Math.max(0, totalRegistered - totalSubmitted),
          byCampus: byCampus.map((c) => ({ campus: c._id, count: c.count })),
          byReviewStatus: byReviewStatus.map((s) => ({ status: s._id, count: s.count })),
          byCategory: byCategory.map((c) => ({ category: c._id || 'Unspecified', count: c.count })),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/problem-statements/:id - Update review status / score / notes
router.patch('/problem-statements/:id', async (req, res, next) => {
  try {
    const parsed = updateProblemStatementZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid review update payload',
      });
    }

    const updated = await ProblemStatement.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Problem statement not found' });
    }

    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/problem-statements/:id
router.delete('/problem-statements/:id', async (req, res, next) => {
  try {
    const deleted = await ProblemStatement.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Problem statement not found' });
    }
    return res.json({ success: true, message: 'Problem statement deleted' });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/problem-statements/export - CSV export of all Phase-1 submissions
router.get('/problem-statements/export', async (_req, res, next) => {
  try {
    const rows = await ProblemStatement.find().sort({ submittedAt: -1 }).lean();
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Registration ID',
      'Team Name',
      'Campus',
      'Team Size',
      'Leader Name',
      'Leader Email',
      'Problem Title',
      'Category (Software/Hardware)',
      'SDG Theme',
      'What is the exact problem',
      'Who are facing it',
      'Why is it important to solve',
      'Faced personally / relatives (Yes/No)',
      'Personal / relatives details',
      'What motivated you to choose this problem',
      'Current solutions',
      'Drawbacks in current solutions',
      'Relevant problem? (Yes/No)',
      'Relevant problem justification',
      'Team passionate? (Yes/No)',
      'Team passionate justification',
      'Painful or desirable? (Yes/No)',
      'Painful or desirable justification',
      'Matters to many? (Yes/No)',
      'Matters to many justification',
      'Not solved many times already? (Yes/No)',
      'Not solved justification',
      'Review Status',
      'Score',
      'Reviewer Notes',
      'Revisions',
      'Submitted At',
    ];
    const csvLines = [
      headers.map(esc).join(','),
      ...rows.map((r) =>
        [
          r.registrationId,
          r.teamName,
          r.campus,
          r.teamSize,
          r.leaderName,
          r.leaderEmail,
          r.problemTitle,
          r.category || '',
          r.sdgTheme,
          r.exactProblem,
          r.whoAreFacing,
          r.whyImportant,
          r.personalExperienceChoice,
          r.personalExperience,
          r.motivation,
          r.currentSolutions,
          r.drawbacks,
          r.isRelevant?.answer,
          r.isRelevant?.explanation,
          r.isTeamPassionate?.answer,
          r.isTeamPassionate?.explanation,
          r.isPainfulOrDesirable?.answer,
          r.isPainfulOrDesirable?.explanation,
          r.mattersToMany?.answer,
          r.mattersToMany?.explanation,
          r.notAlreadySolved?.answer,
          r.notAlreadySolved?.explanation,
          r.reviewStatus,
          r.score ?? '',
          r.reviewerNotes,
          r.revisionCount,
          new Date(r.submittedAt || r.createdAt).toISOString(),
        ]
          .map(esc)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="phase1-problem-statements.csv"');
    return res.send(csvLines.join('\n'));
  } catch (err) {
    return next(err);
  }
});

// ==================== ADMIN EMAIL BROADCAST ====================

// GET /api/admin/email/status - Check email readiness (never exposes secrets)
router.get('/email/status', async (_req, res, next) => {
  try {
    const cfg = getEmailConfig();
    const frontendUrl = (process.env.FRONTEND_URL || 'https://build-for-andhrapradesh.vercel.app').replace(/\/+$/, '');
    const [totalActive, totalSubmitted] = await Promise.all([
      Registration.countDocuments({ status: { $ne: 'Withdrawn' } }),
      ProblemStatement.countDocuments(),
    ]);

    return res.json({
      success: true,
      data: {
        smtpConfigured: cfg.configured,
        provider: cfg.provider,
        providerLabel: cfg.providerLabel,
        smtpHost: cfg.host || null,
        smtpPort: cfg.configured ? cfg.port : null,
        smtpFrom: cfg.from || null,
        frontendUrl,
        totalActiveTeams: totalActive,
        totalSubmitted,
        pendingSubmission: Math.max(0, totalActive - totalSubmitted),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/email/leaders-csv - Backup CSV of team leaders + personal Phase-1 link
router.get('/email/leaders-csv', async (_req, res, next) => {
  try {
    const frontendUrl = (process.env.FRONTEND_URL || 'https://build-for-andhrapradesh.vercel.app').replace(/\/+$/, '');
    const [teams, submittedIds] = await Promise.all([
      Registration.find({ status: { $ne: 'Withdrawn' } }).sort({ campus: 1, teamName: 1 }).lean(),
      ProblemStatement.distinct('registrationId'),
    ]);
    const submittedSet = new Set(submittedIds);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Registration ID',
      'Team Name',
      'Campus',
      'Leader Name',
      'Leader Email',
      'Leader Phone',
      'Phase-1 Submitted',
      'Personalized Phase-1 Link',
    ];
    const lines = [
      headers.map(esc).join(','),
      ...teams.map((t) =>
        [
          t.registrationId,
          t.teamName,
          t.campus,
          t.leader?.fullName,
          t.leader?.email,
          t.leader?.phone,
          submittedSet.has(t.registrationId) ? 'Yes' : 'No',
          `${frontendUrl}/phase-1?id=${encodeURIComponent(t.registrationId)}`,
        ]
          .map(esc)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="team-leaders-phase1-links.csv"');
    return res.send(lines.join('\n'));
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/email/send - Send test email or bulk Phase-1 emails to team leaders
router.post('/email/send', async (req, res, next) => {
  try {
    const parsed = emailSendZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid email request',
      });
    }

    const { mode, testEmail, campus, filter, subject, bodyTemplate } = parsed.data;
    const frontendUrl = (process.env.FRONTEND_URL || 'https://build-for-andhrapradesh.vercel.app').replace(/\/+$/, '');

    const cfg = getEmailConfig();
    if (!cfg.configured) {
      return res.status(400).json({
        success: false,
        message:
          'Email provider not configured. Add BREVO_API_KEY + EMAIL_FROM (recommended on Render Free, port 443) or SMTP_* variables.',
      });
    }

    const smtpSession =
      cfg.provider === 'smtp' ? createTransporter({ pool: mode === 'bulk' }) : null;
    const from = smtpSession ? smtpSession.from : cfg.from;
    const transporter = smtpSession ? smtpSession.transporter : null;

    if (mode === 'test') {
      if (!testEmail) {
        if (transporter) transporter.close();
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid test recipient email address.',
        });
      }
      const sampleVars = {
        teamName: 'Sample Innovators',
        leaderName: 'Team Leader',
        registrationId: 'BFAP-E1-1001A',
        campus: 'RGUKT Nuzvid',
        phase1Url: `${frontendUrl}/phase-1?id=BFAP-E1-1001A`,
      };
      const renderedSubject = `[TEST] ${renderTemplate(subject, sampleVars)}`;
      const renderedText = renderTemplate(bodyTemplate, sampleVars);

      try {
        await sendEmail({
          provider: cfg.provider,
          transporter,
          from,
          to: testEmail,
          subject: renderedSubject,
          text: `${renderedText}\n\nPhase-1 Portal: ${sampleVars.phase1Url}`,
          html: buildHtmlEmail({
            subject: renderTemplate(subject, sampleVars),
            bodyText: renderedText,
            phase1Url: sampleVars.phase1Url,
            teamName: sampleVars.teamName,
            registrationId: sampleVars.registrationId,
          }),
        });
      } catch (err) {
        if (transporter) transporter.close();
        return res.status(502).json({
          success: false,
          message: err.message || 'Failed to send test email.',
        });
      }
      if (transporter) transporter.close();

      return res.json({
        success: true,
        message: `Test email sent to ${testEmail} via ${cfg.providerLabel}`,
        data: { sent: 1, failed: 0, failures: [] },
      });
    }

    // Bulk mode
    const teamQuery = { status: { $ne: 'Withdrawn' } };
    if (campus && campus !== 'ALL') {
      teamQuery.campus = campus;
    }

    const [teams, submittedIds] = await Promise.all([
      Registration.find(teamQuery)
        .select('registrationId teamName campus leader')
        .sort({ createdAt: 1 })
        .lean(),
      ProblemStatement.distinct('registrationId'),
    ]);
    const submittedSet = new Set(submittedIds);

    const recipients = teams.filter((t) => {
      if (!t.leader?.email) return false;
      if (filter === 'not_submitted') return !submittedSet.has(t.registrationId);
      if (filter === 'submitted') return submittedSet.has(t.registrationId);
      return true;
    });

    if (recipients.length === 0) {
      if (transporter) transporter.close();
      return res.status(400).json({
        success: false,
        message: 'No team leaders match the selected filters.',
      });
    }

    let sent = 0;
    const failures = [];

    // Throttled sequential sends to stay well within provider limits
    for (const team of recipients) {
      const vars = {
        teamName: team.teamName,
        leaderName: team.leader.fullName || 'Team Leader',
        registrationId: team.registrationId,
        campus: team.campus,
        phase1Url: `${frontendUrl}/phase-1?id=${encodeURIComponent(team.registrationId)}`,
      };
      const renderedSubject = renderTemplate(subject, vars);
      const renderedText = renderTemplate(bodyTemplate, vars);

      try {
        await sendEmail({
          provider: cfg.provider,
          transporter,
          from,
          to: team.leader.email,
          subject: renderedSubject,
          text: `${renderedText}\n\nPhase-1 Portal: ${vars.phase1Url}`,
          html: buildHtmlEmail({
            subject: renderedSubject,
            bodyText: renderedText,
            phase1Url: vars.phase1Url,
            teamName: vars.teamName,
            registrationId: vars.registrationId,
          }),
        });
        sent += 1;
      } catch (err) {
        failures.push({
          registrationId: team.registrationId,
          teamName: team.teamName,
          email: team.leader.email,
          error: err.message || 'Send failed',
        });
      }

      await new Promise((resolve) => setTimeout(resolve, 120));
    }

    if (transporter) transporter.close();

    return res.json({
      success: true,
      message: `Sent ${sent} of ${recipients.length} email(s) via ${cfg.providerLabel}.${failures.length ? ` ${failures.length} failed.` : ''}`,
      data: {
        totalTargets: recipients.length,
        sent,
        failed: failures.length,
        failures: failures.slice(0, 50),
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
