const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema(
  {
    answer: { type: String, enum: ['Yes', 'No'], required: true },
    explanation: { type: String, trim: true, required: true, maxlength: 1200 },
  },
  { _id: false }
);

const problemStatementSchema = new mongoose.Schema(
  {
    registrationRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Registration',
      required: true,
    },
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    teamName: { type: String, required: true, trim: true },
    campus: { type: String, required: true, trim: true },
    teamSize: { type: Number, required: true },
    leaderName: { type: String, required: true, trim: true },
    leaderEmail: { type: String, required: true, trim: true, lowercase: true },

    problemTitle: { type: String, required: true, trim: true, maxlength: 180 },
    category: {
      type: String,
      enum: ['Software', 'Hardware', 'Hardware & Software'],
      required: true,
      default: 'Software',
    },
    sdgTheme: { type: String, required: true, trim: true, maxlength: 180 },

    // Section A: Problem Definition
    exactProblem: { type: String, required: true, trim: true, maxlength: 2400 },
    whoAreFacing: { type: String, required: true, trim: true, maxlength: 1600 },
    whyImportant: { type: String, required: true, trim: true, maxlength: 2400 },
    personalExperienceChoice: { type: String, enum: ['Yes', 'No'], required: true },
    personalExperience: { type: String, required: true, trim: true, maxlength: 2000 },
    motivation: { type: String, required: true, trim: true, maxlength: 2000 },
    currentSolutions: { type: String, required: true, trim: true, maxlength: 2400 },
    drawbacks: { type: String, trim: true, default: '', maxlength: 2400 },

    // Section B: Validation Checklist (from official rubric image)
    isRelevant: { type: checklistItemSchema, required: true },
    isTeamPassionate: { type: checklistItemSchema, required: true },
    isPainfulOrDesirable: { type: checklistItemSchema, required: true },
    mattersToMany: { type: checklistItemSchema, required: true },
    notAlreadySolved: { type: checklistItemSchema, required: true },

    originalityConfirmed: { type: Boolean, required: true, default: true },
    wordCounts: { type: mongoose.Schema.Types.Mixed, default: {} },

    // Admin review fields
    reviewStatus: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Shortlisted', 'Not Shortlisted'],
      default: 'Submitted',
    },
    score: { type: Number, min: 0, max: 100, default: null },
    reviewerNotes: { type: String, trim: true, default: '', maxlength: 1000 },

    submittedAt: { type: Date, default: Date.now },
    revisionCount: { type: Number, default: 1 },
  },
  { timestamps: true }
);

problemStatementSchema.index({ campus: 1, reviewStatus: 1 });
problemStatementSchema.index({ submittedAt: -1 });

module.exports = mongoose.model('ProblemStatement', problemStatementSchema);
