const mongoose = require('mongoose');

const roadmapItemSchema = new mongoose.Schema({
  contentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Content', required: true },
  order: { type: Number, required: true },
  isOptional: { type: Boolean, default: false },
  estimatedTime: Number, // in minutes
  prerequisites: [mongoose.Schema.Types.ObjectId] // other roadmap items
});

const roadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  domain: {
    type: String,
    enum: ['engineering', 'management', 'science', 'commerce', 'arts'],
    required: true
  },
  goal: {
    type: String,
    enum: ['placement', 'higher-studies', 'entrepreneurship', 'government-jobs', 'skill-development'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  items: [roadmapItemSchema],
  totalEstimatedTime: Number, // in hours
  progress: {
    completedItems: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 }
  },
  aiGenerated: { type: Boolean, default: true },
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  completedAt: Date
}, {
  timestamps: true
});

// Update progress when items are completed
roadmapSchema.methods.updateProgress = function() {
  this.progress.totalItems = this.items.length;
  this.progress.percentage = this.progress.totalItems > 0 
    ? (this.progress.completedItems / this.progress.totalItems) * 100 
    : 0;
  
  if (this.progress.percentage >= 100) {
    this.completedAt = new Date();
  }
};

const roadmapFeedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: 'Roadmap', required: true },
  contentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Content' },
  feedbackType: {
    type: String,
    enum: ['like', 'dislike', 'too-easy', 'too-hard', 'irrelevant', 'helpful'],
    required: true
  },
  comment: String,
  suggestion: String
}, {
  timestamps: true
});

const Roadmap = mongoose.model('Roadmap', roadmapSchema);
const RoadmapFeedback = mongoose.model('RoadmapFeedback', roadmapFeedbackSchema);

module.exports = { Roadmap, RoadmapFeedback };