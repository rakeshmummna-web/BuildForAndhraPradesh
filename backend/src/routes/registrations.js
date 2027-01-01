const express = require('express');
const crypto = require('crypto');
const Registration = require('../models/Registration');
const EventConfig = require('../models/EventConfig');
const { createRegistrationZod } = require('../middleware/validation');

const router = express.Router();

function generateRegistrationId() {
  const random = crypto.randomBytes(2).toString('hex').toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BFAP-E1-${num}${random.slice(0, 1)}`;
}

// POST /api/registrations - Register a new team (3-5 students)
router.post('/', async (req, res, next) => {
  try {
    const config = await EventConfig.findOne({ slug: 'build-for-andhra-pradesh-e1' })
      .select('registrationOpen registrationDeadline')
      .lean();
    if (!config || config.registrationOpen === false) {
      return res.status(403).json({
        success: false,
        message: 'Registrations for the 30 days Techno-Intellect Challenge are now closed.',
      });
    }

    const parsed = createRegistrationZod.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid registration data',
        errors: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }

    const data = parsed.data;
    const teamNameNormalized = data.teamName.toLowerCase().trim();

    const existingTeam = await Registration.findOne({ teamNameNormalized }).lean();
    if (existingTeam) {
      return res.status(409).json({
        success: false,
        message: `Team "${data.teamName}" is already registered. Please pick a unique team name.`,
      });
    }

    const leaderEmail = data.leader.email.toLowerCase().trim();
    const existingLeader = await Registration.findOne({
      $or: [{ 'leader.email': leaderEmail }, { 'members.email': leaderEmail }],
      status: { $ne: 'Withdrawn' },
    }).lean();

    if (existingLeader) {
      return res.status(409).json({
        success: false,
        message: `The email ${leaderEmail} is already registered under team "${existingLeader.teamName}" (${existingLeader.registrationId}).`,
      });
    }

    let registrationId = generateRegistrationId();
    for (let i = 0; i < 5; i += 1) {
      const clash = await Registration.exists({ registrationId });
      if (!clash) break;
      registrationId = generateRegistrationId();
    }

    const normalizedCampus = data.campus;
    const institutionName = normalizedCampus;

    const record = await Registration.create({
      registrationId,
      teamName: data.teamName,
      teamNameNormalized,
      teamSize: data.teamSize,
      campus: normalizedCampus,
      institutionName,
      ideaDomain: data.ideaDomain || '',
      projectTitle: data.projectTitle || '',
      projectPitch: data.projectPitch || '',
      leader: {
        ...data.leader,
        email: leaderEmail,
        campus: data.leader.campus || institutionName,
        role: data.leader.role || 'Team Lead',
      },
      members: data.members.map((m) => ({
        ...m,
        email: m.email.toLowerCase().trim(),
        campus: m.campus || institutionName,
        role: m.role || 'Member',
      })),
      agreedToRules: data.agreedToRules,
      status: 'Registered',
      currentPhase: 1,
      source: 'web',
    });

    return res.status(201).json({
      success: true,
      message: 'Team registered successfully for the 30 days Techno-Intellect Challenge!',
      data: {
        registrationId: record.registrationId,
        teamName: record.teamName,
        teamSize: record.teamSize,
        campus: record.campus,
        institutionName: record.institutionName,
        ideaDomain: record.ideaDomain,
        projectTitle: record.projectTitle,
        leader: {
          fullName: record.leader.fullName,
          email: record.leader.email,
          gender: record.leader.gender,
          campus: record.leader.campus,
          yearOfStudy: record.leader.yearOfStudy,
          branch: record.leader.branch,
        },
        membersCount: record.members.length,
        members: record.members.map((m) => ({
          fullName: m.fullName,
          gender: m.gender,
          campus: m.campus,
          role: m.role,
          yearOfStudy: m.yearOfStudy,
          branch: m.branch,
        })),
        status: record.status,
        currentPhase: record.currentPhase,
        createdAt: record.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/registrations/check-team?name=... - Quick availability check
router.get('/check-team', async (req, res, next) => {
  try {
    const raw = String(req.query.name || '').trim();
    if (raw.length < 2) {
      return res.json({ success: true, available: false, reason: 'Too short' });
    }
    const exists = await Registration.exists({ teamNameNormalized: raw.toLowerCase() });
    return res.json({ success: true, available: !exists });
  } catch (err) {
    return next(err);
  }
});

// GET /api/registrations/lookup?query=... - Track registration by Team ID or Leader Email
router.get('/lookup', async (req, res, next) => {
  try {
    const q = String(req.query.query || '').trim();
    if (!q || q.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid Registration ID (e.g. BFA-27-1042A) or Leader Email.',
      });
    }

    const isEmail = q.includes('@');
    const filter = isEmail
      ? { 'leader.email': q.toLowerCase() }
      : { registrationId: q.toUpperCase() };

    const record = await Registration.findOne(filter).select('-notes -__v').lean();

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'No registration found matching that ID or email.',
      });
    }

    return res.json({
      success: true,
      data: {
        registrationId: record.registrationId,
        teamName: record.teamName,
        teamSize: record.teamSize,
        campus: record.campus,
        institutionName: record.institutionName,
        ideaDomain: record.ideaDomain,
        projectTitle: record.projectTitle,
        projectPitch: record.projectPitch,
        status: record.status,
        currentPhase: record.currentPhase,
        leader: {
          fullName: record.leader.fullName,
          email: record.leader.email,
          gender: record.leader.gender,
          campus: record.leader.campus,
          yearOfStudy: record.leader.yearOfStudy,
          branch: record.leader.branch,
          role: record.leader.role,
        },
        members: (record.members || []).map((m) => ({
          fullName: m.fullName,
          gender: m.gender,
          campus: m.campus,
          yearOfStudy: m.yearOfStudy,
          branch: m.branch,
          role: m.role,
        })),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/registrations/stats - Public anonymized stats for homepage counters
router.get('/stats', async (_req, res, next) => {
  try {
    const [totals, campusBreakdown, sizeBreakdown] = await Promise.all([
      Registration.aggregate([
        { $match: { status: { $ne: 'Withdrawn' } } },
        {
          $group: {
            _id: null,
            teams: { $sum: 1 },
            builders: { $sum: '$teamSize' },
          },
        },
      ]),
      Registration.aggregate([
        { $match: { status: { $ne: 'Withdrawn' } } },
        { $group: { _id: '$campus', teams: { $sum: 1 }, builders: { $sum: '$teamSize' } } },
        { $sort: { teams: -1 } },
      ]),
      Registration.aggregate([
        { $match: { status: { $ne: 'Withdrawn' } } },
        { $group: { _id: '$teamSize', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const summary = totals[0] || { teams: 0, builders: 0 };

    return res.json({
      success: true,
      data: {
        totalTeams: summary.teams,
        totalBuilders: summary.builders,
        campusBreakdown: campusBreakdown.map((c) => ({
          campus: c._id,
          teams: c.teams,
          builders: c.builders,
        })),
        sizeBreakdown: sizeBreakdown.map((s) => ({
          teamSize: s._id,
          count: s.count,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
