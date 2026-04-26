import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Chip,
  LinearProgress,
  Alert,
  CircularProgress,
  Grid,
  Divider,
  Paper
} from '@mui/material';
import { MicNone, CheckCircle, Refresh } from '@mui/icons-material';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const Interview = () => {
  const { user } = useAuth();
  const [step, setStep] = useState('setup'); // setup | interview | results
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState('');

  const startInterview = async () => {
    setLoading(true);
    try {
      const skillList = skills.split(',').map(s => s.trim()).filter(Boolean);
      const response = await axios.post('/api/interview/generate', {
        jobRole: user?.careerGoal || 'general-role',
        skills: skillList,
        difficulty: 'intermediate'
      });
      setQuestions(response.data.questions);
      setStep('interview');
    } catch (error) {
      toast.error('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const formattedAnswers = questions.map((_, i) => answers[i] || '');
      const response = await axios.post('/api/interview/submit', {
        questions,
        answers: formattedAnswers,
        jobRole: user?.careerGoal || 'general-role'
      });
      setResults(response.data.evaluation);
      setStep('results');
    } catch (error) {
      toast.error('Failed to submit interview');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep('setup');
    setQuestions([]);
    setAnswers({});
    setCurrentQ(0);
    setResults(null);
    setSkills('');
  };

  if (step === 'setup') {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Mock Interview
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Practice with AI-generated interview questions tailored to your domain and skills.
        </Typography>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <MicNone color="primary" sx={{ fontSize: 40, mr: 2 }} />
              <Box>
                <Typography variant="h6" fontWeight="bold">Start a Mock Interview</Typography>
                <Typography variant="body2" color="text.secondary">
                  Domain: {user?.domain} | Difficulty: Intermediate
                </Typography>
              </Box>
            </Box>

            <TextField
              fullWidth
              label="Your Skills (comma-separated)"
              placeholder="e.g. React, Node.js, Python, SQL"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              sx={{ mb: 3 }}
            />

            <Button
              variant="contained"
              size="large"
              onClick={startInterview}
              disabled={loading}
              sx={{ px: 4 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Generate Questions'}
            </Button>
          </CardContent>
        </Card>
      </Container>
    );
  }

  if (step === 'interview') {
    const q = questions[currentQ];
    const progress = ((currentQ + 1) / questions.length) * 100;

    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Mock Interview
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Question {currentQ + 1} of {questions.length}
          </Typography>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        </Box>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Chip label={q.topic || 'general'} size="small" color="primary" sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {q.question || q}
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={5}
              placeholder="Type your answer here..."
              value={answers[currentQ] || ''}
              onChange={(e) => setAnswers({ ...answers, [currentQ]: e.target.value })}
              sx={{ mt: 2 }}
            />
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => setCurrentQ(currentQ - 1)}
            disabled={currentQ === 0}
          >
            Previous
          </Button>

          {currentQ < questions.length - 1 ? (
            <Button
              variant="contained"
              onClick={() => setCurrentQ(currentQ + 1)}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Submit Interview'}
            </Button>
          )}
        </Box>
      </Container>
    );
  }

  if (step === 'results' && results) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <CheckCircle color="success" sx={{ fontSize: 80, mb: 2 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Interview Complete!
          </Typography>
          <Typography variant="h2" color="primary" fontWeight="bold">
            {results.score}%
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {results.summary}
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 4 }}>
          {results.recommendations?.map((rec, i) => (
            <Grid item xs={12} sm={6} key={i}>
              <Paper sx={{ p: 2, backgroundColor: 'primary.light', color: 'white', borderRadius: 2 }}>
                <Typography variant="body2">{rec}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h6" gutterBottom fontWeight="bold">
          Detailed Feedback
        </Typography>

        {results.detailedFeedback?.map((item, i) => (
          <Card key={i} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Q{i + 1}: {item.question}
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Your answer: {item.yourAnswer || '(no answer)'}
              </Typography>
              <Alert severity={item.score >= 70 ? 'success' : 'warning'} sx={{ mt: 1 }}>
                Score: {item.score}% — {item.feedback}
              </Alert>
            </CardContent>
          </Card>
        ))}

        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={reset}
          sx={{ mt: 2 }}
        >
          Try Again
        </Button>
      </Container>
    );
  }

  return null;
};

export default Interview;
