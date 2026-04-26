const express = require('express');
const { Content, UserContentInteraction } = require('../models/Content');
const auth = require('../middleware/auth');
const { ensureDomainLearningResources } = require('../services/externalLearningResources');

const router = express.Router();

// Get user's bookmarked content
router.get('/user/bookmarks', auth, async (req, res) => {
    try {
        const userId = req.user.userId;

        const bookmarks = await UserContentInteraction.find({
            userId,
            bookmarked: true
        }).populate('contentId', 'title type duration difficulty topic description');

        res.json(bookmarks);
    } catch (error) {
        console.error('Get bookmarks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user's learning progress
router.get('/user/progress', auth, async (req, res) => {
    try {
        const userId = req.user.userId;

        const interactions = await UserContentInteraction.find({ userId })
            .populate('contentId', 'title type duration difficulty topic');

        const stats = {
            totalContent: interactions.length,
            completed: interactions.filter(i => i.status === 'completed').length,
            inProgress: interactions.filter(i => i.status === 'in-progress').length,
            totalTimeSpent: interactions.reduce((total, i) => total + i.timeSpent, 0),
            averageRating: 0,
            contentByType: {}
        };

        // Calculate average rating
        const ratedInteractions = interactions.filter(i => i.rating);
        if (ratedInteractions.length > 0) {
            stats.averageRating = ratedInteractions.reduce((sum, i) => sum + i.rating, 0) / ratedInteractions.length;
        }

        // Group by content type
        interactions.forEach(interaction => {
            const type = interaction.contentId?.type || 'unknown';
            if (!stats.contentByType[type]) {
                stats.contentByType[type] = { total: 0, completed: 0 };
            }
            stats.contentByType[type].total++;
            if (interaction.status === 'completed') {
                stats.contentByType[type].completed++;
            }
        });

        res.json(stats);
    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Search content
router.get('/search/:query', auth, async (req, res) => {
    try {
        const { query } = req.params;
        const { domain, type, difficulty } = req.query;
        const User = require('../models/User');
        const user = await User.findById(req.user.userId);

        if (user) {
            await ensureDomainLearningResources({
                domain: domain || user.domain,
                difficulty: difficulty || user.learningPreferences.difficulty,
                weakTopics: user.assessmentResults.skillGaps
            });
        }

        const searchCriteria = {
            $and: [
                {
                    $or: [
                        { title: { $regex: query, $options: 'i' } },
                        { description: { $regex: query, $options: 'i' } },
                        { topic: { $regex: query, $options: 'i' } },
                        { 'metadata.tags': { $regex: query, $options: 'i' } }
                    ]
                },
                { isActive: true }
            ]
        };

        if (domain) searchCriteria.$and.push({ domain });
        if (type) searchCriteria.$and.push({ type });
        if (difficulty) searchCriteria.$and.push({ difficulty });

        const content = await Content.find(searchCriteria)
            .sort({ 'ratings.average': -1, createdAt: -1 })
            .limit(50);

        res.json(content);
    } catch (error) {
        console.error('Search content error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get recommended content for user
router.get('/user/recommendations', auth, async (req, res) => {
    try {
        const userId = req.user.userId;
        const User = require('../models/User');

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await ensureDomainLearningResources({
            domain: user.domain,
            difficulty: user.learningPreferences.difficulty,
            weakTopics: user.assessmentResults.skillGaps
        });

        // Get user's completed content to avoid recommending again
        const completedInteractions = await UserContentInteraction.find({
            userId,
            status: 'completed'
        });
        const completedContentIds = completedInteractions.map(i => i.contentId);

        // Build recommendation criteria
        const criteria = {
            domain: user.domain,
            difficulty: user.learningPreferences.difficulty,
            isActive: true,
            _id: { $nin: completedContentIds }
        };

        // Get content based on user's weak areas first
        let recommendations = [];

        if (user.assessmentResults.skillGaps.length > 0) {
            const weakAreaContent = await Content.find({
                ...criteria,
                topic: { $in: user.assessmentResults.skillGaps }
            }).sort({ 'ratings.average': -1 }).limit(10);

            recommendations.push(...weakAreaContent);
        }

        // Fill remaining slots with highly rated content
        if (recommendations.length < 10) {
            const generalContent = await Content.find({
                ...criteria,
                _id: { $nin: [...completedContentIds, ...recommendations.map(r => r._id)] }
            }).sort({ 'ratings.average': -1 }).limit(10 - recommendations.length);

            recommendations.push(...generalContent);
        }

        res.json(recommendations);
    } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get content by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const contentId = req.params.id;
        const userId = req.user.userId;

        const content = await Content.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: 'Content not found' });
        }

        // Get user interaction data
        let interaction = await UserContentInteraction.findOne({ userId, contentId });
        if (!interaction) {
            interaction = new UserContentInteraction({ userId, contentId });
            await interaction.save();
        }

        // Update last accessed time
        interaction.lastAccessedAt = new Date();
        await interaction.save();

        res.json({
            content,
            interaction: {
                status: interaction.status,
                progress: interaction.progress,
                timeSpent: interaction.timeSpent,
                rating: interaction.rating,
                liked: interaction.liked,
                bookmarked: interaction.bookmarked,
                notes: interaction.notes
            }
        });
    } catch (error) {
        console.error('Get content error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update content interaction
router.post('/:id/interaction', auth, async (req, res) => {
    try {
        const contentId = req.params.id;
        const userId = req.user.userId;
        const { status, progress, timeSpent, rating, liked, bookmarked, notes } = req.body;

        let interaction = await UserContentInteraction.findOne({ userId, contentId });
        if (!interaction) {
            interaction = new UserContentInteraction({ userId, contentId });
        }

        // Update fields if provided
        if (status !== undefined) interaction.status = status;
        if (progress !== undefined) interaction.progress = progress;
        if (timeSpent !== undefined) interaction.timeSpent += timeSpent;
        if (rating !== undefined) interaction.rating = rating;
        if (liked !== undefined) interaction.liked = liked;
        if (bookmarked !== undefined) interaction.bookmarked = bookmarked;
        if (notes !== undefined) interaction.notes = notes;

        if (status === 'completed') {
            interaction.completedAt = new Date();
            interaction.progress = 100;
        }

        await interaction.save();

        // Update content ratings if user provided a rating
        if (rating !== undefined) {
            await updateContentRating(contentId, rating);
        }

        res.json({ message: 'Interaction updated successfully', interaction });
    } catch (error) {
        console.error('Update interaction error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// Helper function to update content rating
async function updateContentRating(contentId, newRating) {
    const content = await Content.findById(contentId);
    if (!content) return;

    const currentAverage = content.ratings.average || 0;
    const currentCount = content.ratings.count || 0;

    const newAverage = ((currentAverage * currentCount) + newRating) / (currentCount + 1);

    content.ratings.average = Math.round(newAverage * 10) / 10; // Round to 1 decimal
    content.ratings.count = currentCount + 1;

    await content.save();
}

module.exports = router;
