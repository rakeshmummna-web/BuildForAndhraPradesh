const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', ''],
      default: '',
    },
    rollNumber: { type: String, trim: true, default: '', maxlength: 40 },
    campus: { type: String, trim: true, default: '', maxlength: 100 },
    yearOfStudy: {
      type: String,
      enum: ['PUC-1', 'PUC-2', 'E1', 'E2', 'E3', 'E4', 'PG', 'Other', ''],
      default: '',
    },
    branch: { type: String, trim: true, default: '', maxlength: 60 },
    role: { type: String, trim: true, default: 'Member', maxlength: 60 },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    teamName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    teamNameNormalized: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    teamSize: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      enum: ['RGUKT Nuzvid', 'RGUKT RK Valley', 'RGUKT Ongole', 'RGUKT Srikakulam'],
    },
    institutionName: {
      type: String,
      trim: true,
      default: 'RGUKT-AP',
      maxlength: 140,
    },
    ideaDomain: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    projectTitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    projectPitch: {
      type: String,
      trim: true,
      default: '',
      maxlength: 800,
    },
    leader: {
      type: memberSchema,
      required: true,
    },
    members: {
      type: [memberSchema],
      default: [],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length === this.teamSize - 1;
        },
        message: 'Members count must equal teamSize - 1',
      },
    },
    status: {
      type: String,
      enum: ['Registered', 'Verified', 'Phase 1', 'Phase 2', 'Phase 3', 'Finalist', 'Withdrawn'],
      default: 'Registered',
    },
    currentPhase: {
      type: Number,
      min: 1,
      max: 4,
      default: 1,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    agreedToRules: {
      type: Boolean,
      required: true,
      default: true,
    },
    source: {
      type: String,
      default: 'web',
    },
  },
  {
    timestamps: true,
  }
);

registrationSchema.index({ 'leader.email': 1 });
registrationSchema.index({ campus: 1, status: 1 });
registrationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Registration', registrationSchema);
