const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema(
  {
    activity: { type: String, required: true },
    date: { type: String, required: true },
  },
  { _id: false }
);

const phaseSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    stage: { type: String, required: true },
    title: { type: String, required: true },
    focus: { type: String, required: true },
    evaluationDate: { type: String, required: true },
    resultsDate: { type: String, required: true },
    venue: { type: String, required: true },
  },
  { _id: false }
);

const eventConfigSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, default: 'build-for-andhra-pradesh-e1' },
    name: { type: String, required: true },
    challengeTitle: { type: String, required: true },
    edition: { type: String, required: true },
    initiative: { type: String, required: true },
    centre: { type: String, required: true },
    venue: { type: String, required: true },
    university: { type: String, required: true },
    universityShort: { type: String, required: true },
    universityWebsite: { type: String, required: true },
    durationDays: { type: Number, default: 30 },
    teamSizeMin: { type: Number, default: 3 },
    teamSizeMax: { type: Number, default: 5 },
    launchDate: { type: String, default: '26-12-2026' },
    registrationDeadline: { type: String, default: '28-12-2026' },
    registrationDeadlineISO: { type: String, default: '2026-12-28T23:59:59+05:30' },
    resultsAnnouncementDate: { type: String, default: '26-01-2027' },
    eligibility: { type: String, default: 'Students of RGUKT-AP' },
    theme: { type: String, default: 'UN Sustainable Development Goals (Any real problem which needs technology solution)' },
    registrationOpen: { type: Boolean, default: true },
    timeline: [timelineSchema],
    phases: [phaseSchema],
    benefits: [{ type: String }],
    guidelines: [{ type: String }],
    updatedBy: { type: String, default: 'official-seed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventConfig', eventConfigSchema);
