const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [String],
  correctAnswer: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  topic: String,
  explanation: String
});

const assessmentSchema = new mongoose.Schema({
  domain: {
    type: String,
    enum: ['engineering', 'management', 'science', 'commerce', 'arts'],
    required: true
  },
  subDomain: String, // e.g., 'computer-science', 'mechanical', 'electrical'
  title: { type: String, required: true },
  description: String,
  questions: [questionSchema],
  timeLimit: { type: Number, default: 30 }, // in minutes
  passingScore: { type: Number, default: 60 }, // percentage
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

const userAssessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    selectedAnswer: String,
    isCorrect: Boolean,
    timeTaken: Number // in seconds
  }],
  score: { type: Number, required: true },
  percentage: { type: Number, required: true },
  timeSpent: { type: Number, required: true }, // in minutes
  skillAnalysis: {
    strengths: [String],
    weaknesses: [String],
    recommendations: [String]
  },
  completedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const Assessment = mongoose.model('Assessment', assessmentSchema);
const UserAssessment = mongoose.model('UserAssessment', userAssessmentSchema);

module.exports = { Assessment, UserAssessment };