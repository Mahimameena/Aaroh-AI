const express = require('express');
const { Assessment, UserAssessment } = require('../models/Assessment');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { buildAssessmentFeatures, estimateLevel } = require('../services/assessmentFeatures');
const { predictLevelWithPython } = require('../services/pythonLevelPredictor');

const router = express.Router();

// Predict learner level from assessment features using Python model
router.post('/predict-level', auth, async (req, res) => {
  try {
    const features = req.body?.features || req.body;
    const prediction = await predictLevelWithPython(features);

    res.json({
      message: 'Prediction generated successfully',
      prediction
    });
  } catch (error) {
    console.error('Predict level error:', error.message);
    res.status(500).json({
      message: 'Failed to predict learner level using Python model',
      error: error.message
    });
  }
});

// Get assessment for user's domain
router.get('/domain/:domain', auth, async (req, res) => {
  try {
    const { domain } = req.params;
    
    const assessment = await Assessment.findOne({ 
      domain, 
      isActive: true 
    }).select('-questions.correctAnswer -questions.explanation');

    if (!assessment) {
      return res.status(404).json({ message: 'No assessment found for this domain' });
    }

    res.json(assessment);
  } catch (error) {
    console.error('Get assessment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit assessment
router.post('/submit', auth, async (req, res) => {
  try {
    const { assessmentId, answers, timeSpent } = req.body;
    const userId = req.user.userId;

    // Get the assessment with correct answers
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    // Calculate score
    let correctAnswers = 0;
    const processedAnswers = answers.map(answer => {
      const question = assessment.questions.id(answer.questionId);
      const isCorrect = question && question.correctAnswer === answer.selectedAnswer;
      if (isCorrect) correctAnswers++;
      
      return {
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeTaken: answer.timeTaken || 0
      };
    });

    const score = correctAnswers;
    const percentage = (correctAnswers / assessment.questions.length) * 100;
    const assessmentFeatures = buildAssessmentFeatures(assessment, processedAnswers, timeSpent);
    let predictedLevel = estimateLevel(assessmentFeatures);
    let predictionConfidence = 0.6;
    let predictionSource = 'heuristic';

    try {
      const prediction = await predictLevelWithPython(assessmentFeatures);
      if (prediction?.predicted_level) {
        predictedLevel = prediction.predicted_level;
      }
      if (typeof prediction?.confidence === 'number') {
        predictionConfidence = prediction.confidence;
      }
      predictionSource = 'python-model';
    } catch (predictionError) {
      console.warn('Python prediction failed, using heuristic fallback:', predictionError.message);
    }

    // Analyze skills based on answers
    const skillAnalysis = analyzeSkills(assessment.questions, processedAnswers);

    // Save user assessment
    const userAssessment = new UserAssessment({
      userId,
      assessmentId,
      answers: processedAnswers,
      score,
      percentage,
      timeSpent,
      skillAnalysis
    });

    await userAssessment.save();

    // Update user's assessment results
    const user = await User.findById(userId);
    user.assessmentResults = {
      overallScore: score,
      domainScore: percentage,
      skillGaps: skillAnalysis.weaknesses,
      strengths: skillAnalysis.strengths,
      predictedLevel,
      predictionConfidence,
      predictionSource,
      predictionUpdatedAt: new Date(),
      completedAt: new Date()
    };

    // Update learning preferences based on performance
    user.learningPreferences.difficulty = predictedLevel;

    await user.save();

    res.json({
      message: 'Assessment submitted successfully',
      results: {
        score,
        percentage,
        skillAnalysis,
        predictedLevel,
        predictionConfidence,
        predictionSource,
        features: assessmentFeatures,
        recommendations: generateRecommendations(percentage, skillAnalysis)
      }
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's assessment history
router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const assessments = await UserAssessment.find({ userId })
      .populate('assessmentId', 'title domain')
      .sort({ completedAt: -1 });

    res.json(assessments);
  } catch (error) {
    console.error('Get assessment history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to analyze skills
function analyzeSkills(questions, answers) {
  const topicPerformance = {};
  
  questions.forEach((question, index) => {
    const topic = question.topic || 'General';
    if (!topicPerformance[topic]) {
      topicPerformance[topic] = { correct: 0, total: 0 };
    }
    
    topicPerformance[topic].total++;
    if (answers[index] && answers[index].isCorrect) {
      topicPerformance[topic].correct++;
    }
  });

  const strengths = [];
  const weaknesses = [];
  const recommendations = [];

  Object.entries(topicPerformance).forEach(([topic, performance]) => {
    const percentage = (performance.correct / performance.total) * 100;
    
    if (percentage >= 70) {
      strengths.push(topic);
    } else if (percentage < 50) {
      weaknesses.push(topic);
      recommendations.push(`Focus more on ${topic} concepts`);
    }
  });

  return { strengths, weaknesses, recommendations };
}

// Helper function to generate recommendations
function generateRecommendations(percentage, skillAnalysis) {
  const recommendations = [...skillAnalysis.recommendations];
  
  if (percentage < 40) {
    recommendations.push('Start with fundamental concepts');
    recommendations.push('Practice basic problems daily');
  } else if (percentage < 70) {
    recommendations.push('Focus on intermediate level topics');
    recommendations.push('Solve more practice questions');
  } else {
    recommendations.push('Challenge yourself with advanced topics');
    recommendations.push('Work on real-world projects');
  }

  return recommendations;
}

module.exports = router;