const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate mock interview questions based on resume
router.post('/generate', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { jobRole, difficulty, skills } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const hasResumeSkills = Array.isArray(user.resume?.skills) && user.resume.skills.length > 0;
    const requestSkills = Array.isArray(skills) ? skills.filter(Boolean) : [];

    if (!hasResumeSkills && requestSkills.length === 0) {
      return res.status(400).json({ message: 'Please upload your resume or provide skills' });
    }

    // Generate questions based on user's skills and domain
    const questions = generateInterviewQuestions(user, jobRole, difficulty, requestSkills);

    res.json({
      message: 'Interview questions generated successfully',
      questions,
      jobRole,
      difficulty,
      estimatedDuration: questions.length * 3 // 3 minutes per question
    });
  } catch (error) {
    console.error('Generate interview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit mock interview answers
router.post('/submit', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { questions, answers, jobRole } = req.body;

    if (!questions || !answers || questions.length !== answers.length) {
      return res.status(400).json({ message: 'Invalid questions or answers' });
    }

    // Evaluate answers and generate feedback
    const normalizedQuestions = questions.map((q) => (typeof q === 'string' ? q : q?.question || ''));
    const evaluation = evaluateInterviewAnswers(questions, answers);
    
    const mockInterview = {
      date: new Date(),
      jobRole,
      questions: normalizedQuestions,
      answers,
      score: evaluation.overallScore,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      recommendations: evaluation.recommendations
    };

    const user = await User.findByIdAndUpdate(
      userId,
      { $push: { mockInterviews: mockInterview } },
      { new: true }
    );

    res.json({
      message: 'Interview submitted successfully',
      evaluation: {
        score: evaluation.overallScore,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        recommendations: evaluation.recommendations
      }
    });
  } catch (error) {
    console.error('Submit interview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get interview history
router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).select('mockInterviews');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const interviews = user.mockInterviews
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(interview => ({
        id: interview._id,
        date: interview.date,
        jobRole: interview.jobRole,
        score: interview.score,
        questionsCount: interview.questions?.length || 0
      }));

    res.json(interviews);
  } catch (error) {
    console.error('Get interview history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get interview analytics
router.get('/analytics/progress', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).select('mockInterviews');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const interviews = user.mockInterviews.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const analytics = {
      totalInterviews: interviews.length,
      averageScore: interviews.length > 0 
        ? interviews.reduce((sum, i) => sum + i.score, 0) / interviews.length 
        : 0,
      progressTrend: interviews.map(interview => ({
        date: interview.date,
        score: interview.score
      })),
      improvementAreas: getCommonImprovementAreas(interviews),
      strengths: getCommonStrengths(interviews)
    };

    res.json(analytics);
  } catch (error) {
    console.error('Get interview analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get detailed interview results
router.get('/:interviewId', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { interviewId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const interview = user.mockInterviews.id(interviewId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    res.json(interview);
  } catch (error) {
    console.error('Get interview details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to generate interview questions
function generateInterviewQuestions(user, jobRole, difficulty = 'medium', inputSkills = []) {
  const questions = [];
  const skills = [...(user.resume?.skills || []), ...inputSkills];
  const domain = user.domain;

  // Basic questions for all domains
  const basicQuestions = [
    "Tell me about yourself and your background.",
    "Why are you interested in this role?",
    "What are your greatest strengths?",
    "Describe a challenging project you worked on.",
    "Where do you see yourself in 5 years?"
  ];

  // Domain-specific question banks
  const domainQuestions = {
    engineering: {
      easy: [
        "Explain the difference between a compiler and an interpreter.",
        "What is object-oriented programming?",
        "Describe the software development lifecycle.",
        "What is version control and why is it important?"
      ],
      medium: [
        "How would you optimize a slow-performing application?",
        "Explain the concept of database normalization.",
        "Describe different types of testing in software development.",
        "How do you handle errors and exceptions in your code?"
      ],
      hard: [
        "Design a scalable system for handling millions of users.",
        "Explain microservices architecture and its benefits.",
        "How would you implement a caching strategy for a web application?",
        "Describe the CAP theorem and its implications."
      ]
    },
    management: {
      easy: [
        "What is your management style?",
        "How do you motivate team members?",
        "Describe a time you had to make a difficult decision.",
        "How do you handle conflicts in a team?"
      ],
      medium: [
        "How do you prioritize tasks and manage deadlines?",
        "Describe your experience with project management methodologies.",
        "How do you measure team performance?",
        "Tell me about a time you had to lead a change initiative."
      ],
      hard: [
        "How would you turn around an underperforming team?",
        "Describe your approach to strategic planning.",
        "How do you balance stakeholder expectations with team capabilities?",
        "Explain how you would scale a team from 5 to 50 people."
      ]
    }
  };

  // Skill-specific questions
  const skillQuestions = {
    javascript: "Explain closures in JavaScript and provide an example.",
    python: "What are decorators in Python and how do you use them?",
    react: "Explain the component lifecycle in React.",
    nodejs: "How does Node.js handle asynchronous operations?",
    sql: "Write a query to find the second highest salary from an employee table.",
    aws: "Explain the difference between EC2 and Lambda.",
    docker: "What are the benefits of containerization?",
    git: "Explain the difference between merge and rebase."
  };

  // Add basic questions
  questions.push(...basicQuestions.slice(0, 2));

  // Add domain-specific questions
  if (domainQuestions[domain] && domainQuestions[domain][difficulty]) {
    questions.push(...domainQuestions[domain][difficulty].slice(0, 3));
  }

  // Add skill-specific questions
  skills.forEach(skill => {
    const normalizedSkill = skill.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (skillQuestions[normalizedSkill] && questions.length < 10) {
      questions.push(skillQuestions[normalizedSkill]);
    }
  });

  // Add remaining basic questions if needed
  while (questions.length < 8 && questions.length < basicQuestions.length) {
    const remainingBasic = basicQuestions.filter(q => !questions.includes(q));
    if (remainingBasic.length > 0) {
      questions.push(remainingBasic[0]);
    } else {
      break;
    }
  }

  // Return question objects to support richer frontend rendering.
  return questions.slice(0, 8).map((question, index) => ({
    id: index + 1,
    topic: domain,
    question
  }));
}

// Helper function to evaluate interview answers
function evaluateInterviewAnswers(questions, answers) {
  let totalScore = 0;
  const feedback = [];
  const strengths = [];
  const improvements = [];
  const detailedFeedback = [];

  answers.forEach((answer, index) => {
    const rawQuestion = typeof questions[index] === 'string' ? questions[index] : questions[index]?.question;
    const score = evaluateSingleAnswer(rawQuestion || '', answer);
    totalScore += score;

    detailedFeedback.push({
      question: rawQuestion,
      yourAnswer: answer,
      score: score * 10,
      feedback: score >= 8
        ? 'Good structure and relevance in your response.'
        : 'Add more specific examples, outcomes, and technical depth.'
    });

    if (score >= 8) {
      strengths.push(`Strong answer for: "${rawQuestion}"`);
    } else if (score <= 5) {
      improvements.push(`Needs improvement: "${rawQuestion}"`);
      feedback.push(`For "${rawQuestion}", try to provide more specific examples and details.`);
    }
  });

  const overallScore = Math.round((totalScore / (answers.length * 10)) * 100);

  const recommendations = [];
  if (overallScore < 60) {
    recommendations.push("Practice answering common interview questions");
    recommendations.push("Prepare specific examples from your experience");
    recommendations.push("Work on communication skills");
  } else if (overallScore < 80) {
    recommendations.push("Focus on providing more detailed technical explanations");
    recommendations.push("Practice behavioral interview questions");
  } else {
    recommendations.push("Great job! Continue practicing advanced technical questions");
    recommendations.push("Work on leadership and strategic thinking questions");
  }

  return {
    overallScore,
    feedback: feedback.join(' '),
    strengths,
    improvements,
    recommendations,
    detailedFeedback,
    summary: overallScore >= 80
      ? 'Strong interview performance. Keep refining advanced answers.'
      : overallScore >= 60
        ? 'Decent performance. Improve clarity and examples for better impact.'
        : 'Early-stage performance. Focus on fundamentals and structured answering.'
  };
}

// Helper function to evaluate a single answer
function evaluateSingleAnswer(question, answer) {
  if (!answer || answer.trim().length < 10) {
    return 2; // Very poor answer
  }

  const wordCount = answer.trim().split(/\s+/).length;
  let score = 5; // Base score

  // Length-based scoring
  if (wordCount > 50) score += 2;
  if (wordCount > 100) score += 1;

  // Content-based scoring (simple keyword matching)
  const keywords = ['experience', 'project', 'team', 'challenge', 'solution', 'result', 'learned'];
  const keywordMatches = keywords.filter(keyword => 
    answer.toLowerCase().includes(keyword)
  ).length;

  score += Math.min(keywordMatches, 3);

  return Math.min(score, 10);
}

// Helper function to get common improvement areas
function getCommonImprovementAreas(interviews) {
  const allImprovements = interviews.flatMap(i => i.improvements || []);
  const improvementCounts = {};
  
  allImprovements.forEach(improvement => {
    improvementCounts[improvement] = (improvementCounts[improvement] || 0) + 1;
  });

  return Object.entries(improvementCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([improvement, count]) => ({ area: improvement, frequency: count }));
}

// Helper function to get common strengths
function getCommonStrengths(interviews) {
  const allStrengths = interviews.flatMap(i => i.strengths || []);
  const strengthCounts = {};
  
  allStrengths.forEach(strength => {
    strengthCounts[strength] = (strengthCounts[strength] || 0) + 1;
  });

  return Object.entries(strengthCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([strength, count]) => ({ area: strength, frequency: count }));
}

module.exports = router;