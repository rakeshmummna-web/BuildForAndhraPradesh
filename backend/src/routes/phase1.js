const express = require('express');
const Registration = require('../models/Registration');
const ProblemStatement = require('../models/ProblemStatement');
const {
  countWords,
  phase1VerifyZod,
  phase1SubmitZod,
} = require('../middleware/validation');

const router = express.Router();

function sanitizeSubmission(doc) {
  if (!doc) return null;
  return {
    _id: doc._id,
    registrationId: doc.registrationId,
    teamName: doc.teamName,
    campus: doc.campus,
    teamSize: doc.teamSize,
    leaderName: doc.leaderName,
    leaderEmail: doc.leaderEmail,
    problemTitle: doc.problemTitle,
    category: doc.category || 'Software',
    sdgTheme: doc.sdgTheme,
    exactProblem: doc.exactProblem,
    whoAreFacing: doc.whoAreFacing,
    whyImportant: doc.whyImportant,
    personalExperienceChoice: doc.personalExperienceChoice,
    personalExperience: doc.personalExperience,
    motivation: doc.motivation,
    currentSolutions: doc.currentSolutions,
    drawbacks: doc.drawbacks || '',
    isRelevant: doc.isRelevant,
    isTeamPassionate: doc.isTeamPassionate,
    isPainfulOrDesirable: doc.isPainfulOrDesirable,
    mattersToMany: doc.mattersToMany,
    notAlreadySolved: doc.notAlreadySolved,
    originalityConfirmed: doc.originalityConfirmed,
    wordCounts: doc.wordCounts || {},
    reviewStatus: doc.reviewStatus,
    submittedAt: doc.submittedAt,
    updatedAt: doc.updatedAt,
    revisionCount: doc.revisionCount,
  };
}

// GET /api/phase1/status?registrationId=... - Lightweight submission check for /track
router.get('/status', async (req, res, next) => {
  try {
    const regId = String(req.query.registrationId || '').trim().toUpperCase();
    if (!regId || regId.length < 4) {
      return res.status(400).json({ success: false, message: 'Valid Registration ID required.' });
    }
    const existing = await ProblemStatement.findOne({ registrationId: regId })
      .select('registrationId problemTitle sdgTheme reviewStatus submittedAt updatedAt revisionCount')
      .lean();
    if (!existing) {
      return res.json({ success: true, data: { submitted: false } });
    }
    return res.json({
      success: true,
      data: {
        submitted: true,
        problemTitle: existing.problemTitle,
        sdgTheme: existing.sdgTheme,
        reviewStatus: existing.reviewStatus,
        submittedAt: existing.submittedAt,
        updatedAt: existing.updatedAt,
        revisionCount: existing.revisionCount,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/phase1/verify - Verify team leader identity (Registration ID + Leader Email)
router.post('/verify', async (req, res, next) => {
  try {
    const parsed = phase1VerifyZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Enter a valid Registration ID and Team Leader email.',
      });
    }

    const regId = parsed.data.registrationId.toUpperCase().trim();
    const email = parsed.data.leaderEmail.toLowerCase().trim();

    const team = await Registration.findOne({
      registrationId: regId,
      status: { $ne: 'Withdrawn' },
    }).lean();

    if (!team) {
      return res.status(404).json({
        success: false,
        message: `No active registration found with ID "${regId}". Please check your registration pass.`,
      });
    }

    if ((team.leader?.email || '').toLowerCase().trim() !== email) {
      return res.status(403).json({
        success: false,
        message: 'The email address does not match the registered Team Leader email for this Registration ID.',
      });
    }

    const existing = await ProblemStatement.findOne({ registrationId: regId }).lean();

    return res.json({
      success: true,
      data: {
        team: {
          registrationId: team.registrationId,
          teamName: team.teamName,
          campus: team.campus,
          teamSize: team.teamSize,
          status: team.status,
          leader: {
            fullName: team.leader.fullName,
            email: team.leader.email,
            campus: team.leader.campus || team.campus,
          },
          members: (team.members || []).map((m) => ({
            fullName: m.fullName,
            campus: m.campus || team.campus,
          })),
        },
        submission: sanitizeSubmission(existing),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/phase1/submit - Submit or update Phase-1 problem statement
router.post('/submit', async (req, res, next) => {
  try {
    const parsed = phase1SubmitZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Please check all fields and word limits.',
        errors: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }

    const data = parsed.data;
    const regId = data.registrationId.toUpperCase().trim();
    const email = data.leaderEmail.toLowerCase().trim();

    const team = await Registration.findOne({
      registrationId: regId,
      status: { $ne: 'Withdrawn' },
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: `No active registration found with ID "${regId}".`,
      });
    }

    if ((team.leader?.email || '').toLowerCase().trim() !== email) {
      return res.status(403).json({
        success: false,
        message: 'Only the registered Team Leader email can submit or update the Phase-1 Problem Statement.',
      });
    }

    const wordCounts = {
      problemTitle: countWords(data.problemTitle),
      exactProblem: countWords(data.exactProblem),
      whoAreFacing: countWords(data.whoAreFacing),
      whyImportant: countWords(data.whyImportant),
      personalExperience: countWords(data.personalExperience),
      motivation: countWords(data.motivation),
      currentSolutions: countWords(data.currentSolutions),
      drawbacks: countWords(data.drawbacks),
      isRelevant: countWords(data.isRelevant.explanation),
      isTeamPassionate: countWords(data.isTeamPassionate.explanation),
      isPainfulOrDesirable: countWords(data.isPainfulOrDesirable.explanation),
      mattersToMany: countWords(data.mattersToMany.explanation),
      notAlreadySolved: countWords(data.notAlreadySolved.explanation),
    };

    const existing = await ProblemStatement.findOne({ registrationId: regId });
    let saved;

    if (existing) {
      existing.problemTitle = data.problemTitle;
      existing.category = data.category;
      existing.sdgTheme = data.sdgTheme;
      existing.exactProblem = data.exactProblem;
      existing.whoAreFacing = data.whoAreFacing;
      existing.whyImportant = data.whyImportant;
      existing.personalExperienceChoice = data.personalExperienceChoice;
      existing.personalExperience = data.personalExperience;
      existing.motivation = data.motivation;
      existing.currentSolutions = data.currentSolutions;
      existing.drawbacks = data.drawbacks || '';
      existing.isRelevant = data.isRelevant;
      existing.isTeamPassionate = data.isTeamPassionate;
      existing.isPainfulOrDesirable = data.isPainfulOrDesirable;
      existing.mattersToMany = data.mattersToMany;
      existing.notAlreadySolved = data.notAlreadySolved;
      existing.originalityConfirmed = data.originalityConfirmed;
      existing.wordCounts = wordCounts;
      existing.teamName = team.teamName;
      existing.campus = team.campus;
      existing.teamSize = team.teamSize;
      existing.leaderName = team.leader.fullName;
      existing.leaderEmail = email;
      existing.revisionCount = (existing.revisionCount || 1) + 1;
      saved = await existing.save();
    } else {
      saved = await ProblemStatement.create({
        registrationRef: team._id,
        registrationId: team.registrationId,
        teamName: team.teamName,
        campus: team.campus,
        teamSize: team.teamSize,
        leaderName: team.leader.fullName,
        leaderEmail: email,
        problemTitle: data.problemTitle,
        category: data.category,
        sdgTheme: data.sdgTheme,
        exactProblem: data.exactProblem,
        whoAreFacing: data.whoAreFacing,
        whyImportant: data.whyImportant,
        personalExperienceChoice: data.personalExperienceChoice,
        personalExperience: data.personalExperience,
        motivation: data.motivation,
        currentSolutions: data.currentSolutions,
        drawbacks: data.drawbacks || '',
        isRelevant: data.isRelevant,
        isTeamPassionate: data.isTeamPassionate,
        isPainfulOrDesirable: data.isPainfulOrDesirable,
        mattersToMany: data.mattersToMany,
        notAlreadySolved: data.notAlreadySolved,
        originalityConfirmed: data.originalityConfirmed,
        wordCounts,
        reviewStatus: 'Submitted',
        submittedAt: new Date(),
        revisionCount: 1,
      });
    }

    // Move team status forward to Phase 1 if still Registered/Verified
    if (team.status === 'Registered' || team.status === 'Verified') {
      team.status = 'Phase 1';
      await team.save();
    }

    return res.status(existing ? 200 : 201).json({
      success: true,
      message: existing
        ? 'Phase-1 Problem Statement updated successfully.'
        : 'Phase-1 Problem Statement submitted successfully!',
      data: sanitizeSubmission(saved.toObject()),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
