const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: String,
    college: String,
    year: String,
    branch: String,
    city: String,
    state: String
  },
  domain: {
    type: String,
    enum: ['engineering', 'management', 'science', 'commerce', 'arts'],
    required: true
  },
  careerGoal: {
    type: String,
    enum: ['placement', 'higher-studies', 'entrepreneurship', 'government-jobs', 'skill-development']
  },
  assessmentResults: {
    overallScore: { type: Number, default: 0 },
    domainScore: { type: Number, default: 0 },
    skillGaps: [String],
    strengths: [String],
    predictedLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced']
    },
    predictionConfidence: { type: Number, default: 0 },
    predictionSource: {
      type: String,
      enum: ['python-model', 'heuristic'],
      default: 'heuristic'
    },
    predictionUpdatedAt: Date,
    completedAt: Date
  },
  learningPreferences: {
    contentTypes: {
      videos: { type: Number, default: 0 }, // preference score -5 to +5
      pdfs: { type: Number, default: 0 },
      articles: { type: Number, default: 0 },
      interactive: { type: Number, default: 0 }
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    studyTime: { type: Number, default: 60 }, // minutes per day
    language: { type: String, default: 'english' }
  },
  progress: {
    currentRoadmapId: { type: mongoose.Schema.Types.ObjectId, ref: 'Roadmap' },
    completedModules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Content' }],
    totalStudyTime: { type: Number, default: 0 }, // in minutes
    streakDays: { type: Number, default: 0 },
    lastActiveDate: Date
  },
  resume: {
    filename: String,
    uploadDate: Date,
    skills: [String],
    experience: [String],
    projects: [String]
  },
  mockInterviews: [{
    date: { type: Date, default: Date.now },
    jobRole: String,
    score: Number,
    feedback: String,
    strengths: [String],
    improvements: [String],
    recommendations: [String],
    questions: [String],
    answers: [String]
  }],
  subscription: {
    type: { type: String, enum: ['free', 'premium'], default: 'free' },
    expiresAt: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
