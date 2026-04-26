const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  type: {
    type: String,
    enum: ['video', 'pdf', 'article', 'quiz', 'assignment', 'project'],
    required: true
  },
  domain: {
    type: String,
    enum: ['engineering', 'management', 'science', 'commerce', 'arts'],
    required: true
  },
  subDomain: String,
  topic: String,
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  duration: Number, // in minutes
  url: String, // for external content
  content: String, // for text-based content
  metadata: {
    author: String,
    source: String,
    tags: [String],
    language: { type: String, default: 'english' }
  },
  prerequisites: [String], // topics that should be completed first
  learningOutcomes: [String],
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

const userContentInteractionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Content', required: true },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed', 'skipped'],
    default: 'not-started'
  },
  progress: { type: Number, default: 0 }, // percentage
  timeSpent: { type: Number, default: 0 }, // in minutes
  rating: { type: Number, min: 1, max: 5 },
  feedback: String,
  liked: Boolean,
  bookmarked: { type: Boolean, default: false },
  notes: String,
  completedAt: Date,
  lastAccessedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const Content = mongoose.model('Content', contentSchema);
const UserContentInteraction = mongoose.model('UserContentInteraction', userContentInteractionSchema);

module.exports = { Content, UserContentInteraction };