const express = require('express');
const { Roadmap, RoadmapFeedback } = require('../models/Roadmap');
const { Content } = require('../models/Content');
const User = require('../models/User');
const { ensureDomainLearningResources } = require('../services/externalLearningResources');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate personalized roadmap
router.post('/generate', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    
    if (!user.assessmentResults.completedAt) {
      return res.status(400).json({ message: 'Please complete assessment first' });
    }

    await ensureDomainLearningResources({
      domain: user.domain,
      difficulty: user.learningPreferences.difficulty,
      weakTopics: user.assessmentResults.skillGaps
    });

    // Get relevant content based on user profile
    const content = await Content.find({
      domain: user.domain,
      difficulty: user.learningPreferences.difficulty,
      isActive: true
    }).sort({ 'ratings.average': -1, createdAt: -1 });

    if (content.length === 0) {
      return res.status(404).json({ message: 'No content available for your profile' });
    }

    // Create roadmap items with AI-like logic
    const roadmapItems = generateRoadmapItems(content, user);
    
    const roadmap = new Roadmap({
      userId,
      title: `Personalized ${user.domain} Learning Path`,
      description: `Customized roadmap based on your assessment results and career goal: ${user.careerGoal}`,
      domain: user.domain,
      goal: user.careerGoal,
      difficulty: user.learningPreferences.difficulty,
      items: roadmapItems,
      totalEstimatedTime: roadmapItems.reduce((total, item) => total + (item.estimatedTime || 0), 0) / 60
    });

    roadmap.progress.totalItems = roadmapItems.length;
    await roadmap.save();

    // Update user's current roadmap
    user.progress.currentRoadmapId = roadmap._id;
    await user.save();

    const populatedRoadmap = await Roadmap.findById(roadmap._id)
      .populate('items.contentId', 'title type duration difficulty topic url');

    res.json({
      message: 'Roadmap generated successfully',
      roadmap: populatedRoadmap
    });
  } catch (error) {
    console.error('Generate roadmap error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's current roadmap
router.get('/current', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    
    if (!user.progress.currentRoadmapId) {
      return res.status(404).json({ message: 'No active roadmap found' });
    }

    const roadmap = await Roadmap.findById(user.progress.currentRoadmapId)
      .populate('items.contentId', 'title type duration difficulty topic description url');

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    if (shouldAutoRegenerateRoadmap(user, roadmap)) {
      const autoRegeneratedRoadmap = await regenerateRoadmapForLowConfidence(user, roadmap);
      return res.json({
        ...autoRegeneratedRoadmap.toObject(),
        autoRegenerated: true,
        autoRegeneratedReason: 'Low model confidence detected. Roadmap was refreshed automatically.'
      });
    }

    if (shouldAutoRegenerateForResourceCoverage(roadmap)) {
      const refreshedRoadmap = await regenerateRoadmapForResourceCoverage(user, roadmap);
      return res.json({
        ...refreshedRoadmap.toObject(),
        autoRegenerated: true,
        autoRegeneratedReason: 'Roadmap refreshed to prioritize real videos and PDFs.'
      });
    }

    res.json(roadmap);
  } catch (error) {
    console.error('Get current roadmap error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update roadmap progress
router.post('/progress', auth, async (req, res) => {
  try {
    const { roadmapId, contentId, completed } = req.body;
    const userId = req.user.userId;

    const roadmap = await Roadmap.findOne({ _id: roadmapId, userId });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    if (completed) {
      roadmap.progress.completedItems += 1;
      roadmap.updateProgress();
      await roadmap.save();

      // Update user progress
      const user = await User.findById(userId);
      if (!user.progress.completedModules.includes(contentId)) {
        user.progress.completedModules.push(contentId);
      }
      await user.save();
    }

    res.json({
      message: 'Progress updated successfully',
      progress: roadmap.progress
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit feedback on roadmap content
router.post('/feedback', auth, async (req, res) => {
  try {
    const { roadmapId, contentId, feedbackType, comment, suggestion } = req.body;
    const userId = req.user.userId;

    const feedback = new RoadmapFeedback({
      userId,
      roadmapId,
      contentId,
      feedbackType,
      comment,
      suggestion
    });

    await feedback.save();

    // Update user preferences based on feedback
    await updateUserPreferences(userId, feedbackType, contentId);

    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Regenerate roadmap based on feedback
router.post('/regenerate', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    // Get user feedback to understand preferences
    const userFeedback = await RoadmapFeedback.find({ userId }).populate('contentId');
    
    // Deactivate current roadmap
    if (user.progress.currentRoadmapId) {
      await Roadmap.findByIdAndUpdate(user.progress.currentRoadmapId, { isActive: false });
    }

    // Generate new roadmap with updated preferences
    await ensureDomainLearningResources({
      domain: user.domain,
      difficulty: user.learningPreferences.difficulty,
      weakTopics: user.assessmentResults.skillGaps
    });

    const content = await Content.find({
      domain: user.domain,
      isActive: true
    }).sort({ 'ratings.average': -1, createdAt: -1 });

    const roadmapItems = generateImprovedRoadmapItems(content, user, userFeedback);
    
    const newRoadmap = new Roadmap({
      userId,
      title: `Updated ${user.domain} Learning Path`,
      description: 'Regenerated roadmap based on your feedback and preferences',
      domain: user.domain,
      goal: user.careerGoal,
      difficulty: user.learningPreferences.difficulty,
      items: roadmapItems,
      totalEstimatedTime: roadmapItems.reduce((total, item) => total + (item.estimatedTime || 0), 0) / 60,
      version: 2
    });

    newRoadmap.progress.totalItems = roadmapItems.length;
    await newRoadmap.save();

    user.progress.currentRoadmapId = newRoadmap._id;
    await user.save();

    const populatedRoadmap = await Roadmap.findById(newRoadmap._id)
      .populate('items.contentId', 'title type duration difficulty topic url');

    res.json({
      message: 'Roadmap regenerated successfully',
      roadmap: populatedRoadmap
    });
  } catch (error) {
    console.error('Regenerate roadmap error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to generate roadmap items
function generateRoadmapItems(content, user) {
  const items = [];
  let order = 1;

  // Prioritize content based on user's weak areas
  const prioritizedContent = content.sort((a, b) => {
    const aIsWeakArea = user.assessmentResults.skillGaps.includes(a.topic);
    const bIsWeakArea = user.assessmentResults.skillGaps.includes(b.topic);
    
    if (aIsWeakArea && !bIsWeakArea) return -1;
    if (!aIsWeakArea && bIsWeakArea) return 1;
    return 0;
  });

  const preferredOrder = { video: 1, pdf: 2, article: 3, project: 4, assignment: 5, quiz: 6 };
  const typedPriority = prioritizedContent.sort((a, b) => {
    const aScore = preferredOrder[a.type] || 99;
    const bScore = preferredOrder[b.type] || 99;
    return aScore - bScore;
  });

  typedPriority.forEach(contentItem => {
    // Filter based on user preferences
    const preferenceScore = getUserPreferenceScore(contentItem.type, user.learningPreferences);
    
    if (preferenceScore > -3 && contentItem.type !== 'quiz') {
      items.push({
        contentId: contentItem._id,
        order: order++,
        isOptional: preferenceScore < 0,
        estimatedTime: contentItem.duration || 30
      });
    }
  });

  return items;
}

// Helper function to generate improved roadmap items based on feedback
function generateImprovedRoadmapItems(content, user, feedback) {
  const items = [];
  let order = 1;

  // Analyze feedback to understand preferences
  const dislikedTypes = feedback
    .filter(f => f.feedbackType === 'dislike')
    .map(f => f.contentId?.type)
    .filter(Boolean);

  const likedTypes = feedback
    .filter(f => f.feedbackType === 'like')
    .map(f => f.contentId?.type)
    .filter(Boolean);

  // Filter and prioritize content
  const filteredContent = content.filter(contentItem => {
    return !dislikedTypes.includes(contentItem.type);
  });

  // Prioritize liked content types
  const prioritizedContent = filteredContent.sort((a, b) => {
    const aIsLiked = likedTypes.includes(a.type);
    const bIsLiked = likedTypes.includes(b.type);
    
    if (aIsLiked && !bIsLiked) return -1;
    if (!aIsLiked && bIsLiked) return 1;
    return 0;
  });

  const preferredOrder = { video: 1, pdf: 2, article: 3, project: 4, assignment: 5, quiz: 6 };
  const typedPriority = prioritizedContent.sort((a, b) => {
    const aScore = preferredOrder[a.type] || 99;
    const bScore = preferredOrder[b.type] || 99;
    return aScore - bScore;
  });

  typedPriority.forEach(contentItem => {
    if (contentItem.type === 'quiz') return;
    items.push({
      contentId: contentItem._id,
      order: order++,
      isOptional: false,
      estimatedTime: contentItem.duration || 30
    });
  });

  return items;
}

// Helper function to get user preference score for content type
function getUserPreferenceScore(contentType, preferences) {
  const typeMap = {
    'video': preferences.contentTypes.videos,
    'pdf': preferences.contentTypes.pdfs,
    'article': preferences.contentTypes.articles,
    'quiz': preferences.contentTypes.interactive,
    'assignment': preferences.contentTypes.interactive,
    'project': preferences.contentTypes.interactive
  };

  return typeMap[contentType] || 0;
}

// Helper function to update user preferences based on feedback
async function updateUserPreferences(userId, feedbackType, contentId) {
  const user = await User.findById(userId);
  const content = await Content.findById(contentId);
  
  if (!content) return;

  const adjustment = feedbackType === 'like' ? 1 : feedbackType === 'dislike' ? -1 : 0;
  
  switch (content.type) {
    case 'video':
      user.learningPreferences.contentTypes.videos = Math.max(-5, Math.min(5, 
        user.learningPreferences.contentTypes.videos + adjustment));
      break;
    case 'pdf':
      user.learningPreferences.contentTypes.pdfs = Math.max(-5, Math.min(5, 
        user.learningPreferences.contentTypes.pdfs + adjustment));
      break;
    case 'article':
      user.learningPreferences.contentTypes.articles = Math.max(-5, Math.min(5, 
        user.learningPreferences.contentTypes.articles + adjustment));
      break;
    default:
      user.learningPreferences.contentTypes.interactive = Math.max(-5, Math.min(5, 
        user.learningPreferences.contentTypes.interactive + adjustment));
  }

  await user.save();
}

function shouldAutoRegenerateRoadmap(user, roadmap) {
  const threshold = Number(process.env.ROADMAP_REGEN_CONFIDENCE_THRESHOLD || 0.6);
  const confidence = Number(user?.assessmentResults?.predictionConfidence || 0);
  const source = user?.assessmentResults?.predictionSource;

  // Only auto-regenerate once for the initial version.
  if (roadmap.version > 1) return false;

  // If confidence is low and prediction exists, refresh roadmap to safer mixed-path plan.
  return source && confidence > 0 && confidence < threshold;
}

function shouldAutoRegenerateForResourceCoverage(roadmap) {
  const types = (roadmap.items || [])
    .map((item) => item?.contentId?.type)
    .filter(Boolean);

  if (types.length === 0) return true;

  const hasVideo = types.includes('video');
  const hasPdf = types.includes('pdf');
  const mostlyInteractive = types.every((type) => ['quiz', 'assignment', 'project'].includes(type));

  return mostlyInteractive || !hasVideo || !hasPdf;
}

async function regenerateRoadmapForLowConfidence(user, currentRoadmap) {
  const userId = user._id;
  await Roadmap.findByIdAndUpdate(currentRoadmap._id, { isActive: false });

  // Use all difficulty bands to build a broader roadmap when confidence is low.
  await ensureDomainLearningResources({
    domain: user.domain,
    difficulty: user.learningPreferences.difficulty,
    weakTopics: user.assessmentResults.skillGaps
  });

  const content = await Content.find({
    domain: user.domain,
    isActive: true
  }).sort({ 'ratings.average': -1, createdAt: -1 });

  const feedback = await RoadmapFeedback.find({ userId }).populate('contentId');
  const roadmapItems = generateImprovedRoadmapItems(content, user, feedback);

  const newRoadmap = new Roadmap({
    userId,
    title: `Adaptive ${user.domain} Learning Path`,
    description: 'Auto-refreshed roadmap based on low prediction confidence and evolving profile data',
    domain: user.domain,
    goal: user.careerGoal,
    difficulty: user.learningPreferences.difficulty,
    items: roadmapItems,
    totalEstimatedTime: roadmapItems.reduce((total, item) => total + (item.estimatedTime || 0), 0) / 60,
    version: currentRoadmap.version + 1
  });

  newRoadmap.progress.totalItems = roadmapItems.length;
  await newRoadmap.save();

  user.progress.currentRoadmapId = newRoadmap._id;
  await user.save();

  return Roadmap.findById(newRoadmap._id)
    .populate('items.contentId', 'title type duration difficulty topic description');
}

async function regenerateRoadmapForResourceCoverage(user, currentRoadmap) {
  const userId = user._id;
  await Roadmap.findByIdAndUpdate(currentRoadmap._id, { isActive: false });

  await ensureDomainLearningResources({
    domain: user.domain,
    difficulty: user.learningPreferences.difficulty,
    weakTopics: user.assessmentResults.skillGaps
  });

  const content = await Content.find({
    domain: user.domain,
    isActive: true,
    type: { $in: ['video', 'pdf', 'article'] }
  }).sort({ 'ratings.average': -1, createdAt: -1 });

  const roadmapItems = generateImprovedRoadmapItems(content, user, []);

  const newRoadmap = new Roadmap({
    userId,
    title: `Resource-Rich ${user.domain} Learning Path`,
    description: 'Refreshed roadmap focused on real YouTube videos and practical PDF resources',
    domain: user.domain,
    goal: user.careerGoal,
    difficulty: user.learningPreferences.difficulty,
    items: roadmapItems,
    totalEstimatedTime: roadmapItems.reduce((total, item) => total + (item.estimatedTime || 0), 0) / 60,
    version: (currentRoadmap.version || 1) + 1
  });

  newRoadmap.progress.totalItems = roadmapItems.length;
  await newRoadmap.save();

  user.progress.currentRoadmapId = newRoadmap._id;
  await user.save();

  return Roadmap.findById(newRoadmap._id)
    .populate('items.contentId', 'title type duration difficulty topic description url');
}

module.exports = router;
