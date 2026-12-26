const express = require('express');
const Registration = require('../models/Registration');
const { updateStatusZod } = require('../middleware/validation');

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

// PATCH /api/admin/registrations/:id - Update team status / phase / notes
router.patch('/registrations/:id', async (req, res, next) => {
  try {
    const parsed = updateStatusZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid update payload',
      });
    }

    const updated = await Registration.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    return res.json({ success: true, data: updated });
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

module.exports = router;
