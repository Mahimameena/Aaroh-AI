const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/resumes/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const updates = req.body;

    // Remove sensitive fields that shouldn't be updated via this route
    delete updates.password;
    delete updates.email;
    delete updates._id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update learning preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { learningPreferences } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { learningPreferences } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Preferences updated successfully', learningPreferences: user.learningPreferences });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload resume
router.post('/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.userId;
    const { skills, experience, projects } = req.body;

    // Parse skills, experience, and projects if they're JSON strings
    const parsedSkills = typeof skills === 'string' ? JSON.parse(skills) : skills || [];
    const parsedExperience = typeof experience === 'string' ? JSON.parse(experience) : experience || [];
    const parsedProjects = typeof projects === 'string' ? JSON.parse(projects) : projects || [];

    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          resume: {
            filename: req.file.filename,
            uploadDate: new Date(),
            skills: parsedSkills,
            experience: parsedExperience,
            projects: parsedProjects
          }
        }
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Resume uploaded successfully', resume: user.resume });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user dashboard data
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { UserContentInteraction } = require('../models/Content');
    const { Roadmap } = require('../models/Roadmap');

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get current roadmap progress
    let currentRoadmap = null;
    if (user.progress.currentRoadmapId) {
      currentRoadmap = await Roadmap.findById(user.progress.currentRoadmapId)
        .populate('items.contentId', 'title type duration');
    }

    // Get recent activity
    const recentActivity = await UserContentInteraction.find({ userId })
      .populate('contentId', 'title type')
      .sort({ lastAccessedAt: -1 })
      .limit(5);

    // Calculate learning stats
    const totalInteractions = await UserContentInteraction.countDocuments({ userId });
    const completedContent = await UserContentInteraction.countDocuments({ 
      userId, 
      status: 'completed' 
    });

    const totalTimeSpent = await UserContentInteraction.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, total: { $sum: '$timeSpent' } } }
    ]);

    const dashboardData = {
      user: {
        name: `${user.profile.firstName} ${user.profile.lastName}`,
        domain: user.domain,
        careerGoal: user.careerGoal,
        hasCompletedAssessment: !!user.assessmentResults.completedAt,
        subscription: user.subscription
      },
      progress: {
        currentRoadmap,
        completedContent,
        totalContent: totalInteractions,
        completionRate: totalInteractions > 0 ? (completedContent / totalInteractions) * 100 : 0,
        totalStudyTime: totalTimeSpent[0]?.total || 0,
        streakDays: user.progress.streakDays
      },
      recentActivity,
      assessmentResults: user.assessmentResults
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update study streak
router.post('/streak', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const today = new Date();
    const lastActive = user.progress.lastActiveDate;
    
    // Check if user studied yesterday or today
    if (lastActive) {
      const daysDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 0) {
        // Same day, no change to streak
      } else if (daysDiff === 1) {
        // Consecutive day, increment streak
        user.progress.streakDays += 1;
      } else {
        // Streak broken, reset to 1
        user.progress.streakDays = 1;
      }
    } else {
      // First time, start streak
      user.progress.streakDays = 1;
    }

    user.progress.lastActiveDate = today;
    await user.save();

    res.json({ 
      message: 'Streak updated', 
      streakDays: user.progress.streakDays 
    });
  } catch (error) {
    console.error('Update streak error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { UserContentInteraction } = require('../models/Content');
    const mongoose = require('mongoose');
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const contentStats = await UserContentInteraction.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          totalTime: { $sum: '$timeSpent' },
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    const monthlyProgress = await UserContentInteraction.aggregate([
      { $match: { userId: userObjectId, status: 'completed' } },
      {
        $group: {
          _id: { year: { $year: '$completedAt' }, month: { $month: '$completedAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({ contentStats, monthlyProgress });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;