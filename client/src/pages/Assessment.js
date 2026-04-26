import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  LinearProgress,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material';
import { Timer, CheckCircle } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Assessment = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [assessment, setAssessment] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  const fetchAssessment = useCallback(async () => {
    if (!user?.domain) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`/api/assessment/domain/${user.domain}`);
      setAssessment(response.data);
      setTimeLeft(response.data.timeLimit * 60); // Convert to seconds
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment:', error);
      toast.error('Failed to load assessment');
      setLoading(false);
    }
  }, [user?.domain]);

  const handleSubmit = useCallback(async () => {
    if (!assessment) return;

    setSubmitting(true);
    
    try {
      const formattedAnswers = assessment.questions.map(question => ({
        questionId: question._id,
        selectedAnswer: answers[question._id] || '',
        timeTaken: 30 // Default time per question
      }));

      const response = await axios.post('/api/assessment/submit', {
        assessmentId: assessment._id,
        answers: formattedAnswers,
        timeSpent: (assessment.timeLimit * 60 - timeLeft) / 60
      });

      setResults(response.data.results);
      toast.success('Assessment completed successfully!');
    } catch (error) {
      console.error('Error submitting assessment:', error);
      toast.error('Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  }, [assessment, answers, timeLeft]);

  useEffect(() => {
    fetchAssessment();
  }, [fetchAssessment]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && assessment) {
      handleSubmit();
    }
  }, [timeLeft, assessment, handleSubmit]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer
    });
  };

  const handleNext = () => {
    if (currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading Assessment...
        </Typography>
      </Container>
    );
  }

  if (results) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle color="success" sx={{ fontSize: 80, mb: 2 }} />
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Assessment Complete!
          </Typography>
          
          <Card sx={{ mt: 3, mb: 3 }}>
            <CardContent>
              <Typography variant="h3" color="primary" fontWeight="bold">
                {results.percentage}%
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Overall Score
              </Typography>
            </CardContent>
          </Card>

          <Box sx={{ textAlign: 'left', mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Skill Analysis:
            </Typography>
            
            {results.skillAnalysis?.strengths?.length > 0 && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <Typography variant="subtitle2">Strengths:</Typography>
                {results.skillAnalysis.strengths.join(', ')}
              </Alert>
            )}
            
            {results.skillAnalysis?.weaknesses?.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="subtitle2">Areas to Improve:</Typography>
                {results.skillAnalysis.weaknesses.join(', ')}
              </Alert>
            )}
          </Box>

          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/roadmap')}
            sx={{ px: 4 }}
          >
            Get My Learning Roadmap
          </Button>
        </Paper>
      </Container>
    );
  }

  if (!assessment) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">
          No assessment available for your domain. Please contact support.
        </Alert>
      </Container>
    );
  }

  const question = assessment.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / assessment.questions.length) * 100;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight="bold">
            {assessment.title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Timer color="primary" />
            <Typography variant="h6" color="primary" fontWeight="bold">
              {formatTime(timeLeft)}
            </Typography>
          </Box>
        </Box>

        {/* Progress */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Question {currentQuestion + 1} of {assessment.questions.length}
          </Typography>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        </Box>

        {/* Question */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {question.question}
            </Typography>
            
            <RadioGroup
              value={answers[question._id] || ''}
              onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            >
              {question.options.map((option, index) => (
                <FormControlLabel
                  key={index}
                  value={option}
                  control={<Radio />}
                  label={option}
                  sx={{ mb: 1 }}
                />
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {currentQuestion === assessment.questions.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={submitting || !answers[question._id]}
                sx={{ px: 4 }}
              >
                {submitting ? <CircularProgress size={24} /> : 'Submit Assessment'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={!answers[question._id]}
              >
                Next
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Assessment;