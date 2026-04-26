import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  LinearProgress,
  Chip,
  Stack,
  Grid,
  List,
  ListItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  PlayArrow,
  Schedule,
  ThumbUp,
  ThumbDown,
  Refresh,
  VideoLibrary,
  PictureAsPdf,
  Article,
  Quiz
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Roadmap = () => {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedbackDialog, setFeedbackDialog] = useState({ open: false, contentId: null });
  const [feedbackComment, setFeedbackComment] = useState('');
  const [generating, setGenerating] = useState(false);
  const [showCoreResourcesOnly, setShowCoreResourcesOnly] = useState(true);

  const generateRoadmap = useCallback(async () => {
    setGenerating(true);
    try {
      const response = await axios.post('/api/roadmap/generate');
      setRoadmap(response.data.roadmap);
      toast.success('Personalized roadmap generated!');
    } catch (error) {
      console.error('Error generating roadmap:', error);
      toast.error('Failed to generate roadmap. Please complete your assessment first.');
    } finally {
      setGenerating(false);
    }
  }, []);

  const fetchRoadmap = useCallback(async () => {
    try {
      const response = await axios.get('/api/roadmap/current');
      setRoadmap(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        // No roadmap found, generate one
        await generateRoadmap();
      } else {
        console.error('Error fetching roadmap:', error);
        toast.error('Failed to load roadmap');
      }
    } finally {
      setLoading(false);
    }
  }, [generateRoadmap]);

  useEffect(() => {
    fetchRoadmap();
  }, [fetchRoadmap]);

  const handleContentClick = (contentId) => {
    navigate(`/content/${contentId}`);
  };

  const handleFeedback = async (contentId, feedbackType, comment = '') => {
    try {
      await axios.post('/api/roadmap/feedback', {
        roadmapId: roadmap._id,
        contentId,
        feedbackType,
        comment
      });
      
      toast.success('Feedback submitted successfully!');
      setFeedbackDialog({ open: false, contentId: null });
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback');
    }
  };

  const handleRegenerateRoadmap = async () => {
    setGenerating(true);
    try {
      const response = await axios.post('/api/roadmap/regenerate');
      setRoadmap(response.data.roadmap);
      toast.success('Roadmap updated based on your feedback!');
    } catch (error) {
      console.error('Error regenerating roadmap:', error);
      toast.error('Failed to update roadmap');
    } finally {
      setGenerating(false);
    }
  };

  const getContentIcon = (type) => {
    switch (type) {
      case 'video': return <VideoLibrary color="primary" />;
      case 'pdf': return <PictureAsPdf color="error" />;
      case 'article': return <Article color="info" />;
      case 'quiz': return <Quiz color="success" />;
      default: return <PlayArrow color="primary" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'error';
      default: return 'default';
    }
  };

  const filteredRoadmapItems = (roadmap?.items || []).filter((item) => {
    if (!showCoreResourcesOnly) return true;
    const type = item?.contentId?.type;
    return type === 'video' || type === 'pdf';
  });

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your learning path...
        </Typography>
      </Container>
    );
  }

  if (!roadmap && !generating) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="info" sx={{ mb: 3 }}>
          No learning roadmap found. Complete your assessment to get a personalized learning path.
        </Alert>
        <Button
          variant="contained"
          onClick={() => navigate('/assessment')}
          size="large"
        >
          Take Assessment
        </Button>
      </Container>
    );
  }

  if (generating) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Generating your personalized roadmap...
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          This may take a few moments while our AI analyzes your profile.
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Your Learning Roadmap
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          {roadmap.description}
        </Typography>
        
        {/* Progress Overview */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom>
                  Overall Progress
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={roadmap.progress?.percentage || 0}
                  sx={{ height: 10, borderRadius: 5, mb: 1 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {roadmap.progress?.completedItems || 0} of {roadmap.progress?.totalItems || 0} modules completed
                </Typography>
              </Grid>
              <Grid item xs={12} md={4} sx={{ textAlign: 'right' }}>
                <Stack
                  direction="row"
                  spacing={1}
                  justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
                  sx={{ mb: { xs: 1, md: 0 } }}
                >
                  <Chip
                    icon={<VideoLibrary />}
                    label="Videos + PDFs"
                    color={showCoreResourcesOnly ? 'primary' : 'default'}
                    variant={showCoreResourcesOnly ? 'filled' : 'outlined'}
                    onClick={() => setShowCoreResourcesOnly(true)}
                  />
                  <Chip
                    label="All Modules"
                    color={!showCoreResourcesOnly ? 'primary' : 'default'}
                    variant={!showCoreResourcesOnly ? 'filled' : 'outlined'}
                    onClick={() => setShowCoreResourcesOnly(false)}
                  />
                </Stack>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={handleRegenerateRoadmap}
                  disabled={generating}
                >
                  Update Roadmap
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>

      {/* Learning Path */}
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Learning Modules
      </Typography>
      
      <List>
        {filteredRoadmapItems.map((item, index) => (
          <ListItem key={index} sx={{ mb: 2, p: 0 }}>
            <Card sx={{ width: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ mr: 2 }}>
                    {getContentIcon(item.contentId?.type)}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {item.contentId?.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {item.contentId?.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      <Chip
                        label={item.contentId?.type}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={item.contentId?.difficulty}
                        size="small"
                        color={getDifficultyColor(item.contentId?.difficulty)}
                      />
                      {item.estimatedTime && (
                        <Chip
                          icon={<Schedule />}
                          label={`${item.estimatedTime} min`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                      {item.isOptional && (
                        <Chip
                          label="Optional"
                          size="small"
                          color="info"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<PlayArrow />}
                      onClick={() => handleContentClick(item.contentId?._id)}
                    >
                      Start Learning
                    </Button>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleFeedback(item.contentId?._id, 'like')}
                        color="success"
                      >
                        <ThumbUp />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setFeedbackComment('');
                          setFeedbackDialog({ open: true, contentId: item.contentId?._id });
                        }}
                        color="error"
                      >
                        <ThumbDown />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </ListItem>
        ))}
      </List>

      {filteredRoadmapItems.length === 0 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          No video or PDF modules are available in this roadmap yet. Click "Update Roadmap" to refresh resources.
        </Alert>
      )}

      {/* Feedback Dialog */}
      <Dialog
        open={feedbackDialog.open}
        onClose={() => setFeedbackDialog({ open: false, contentId: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Provide Feedback</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Help us improve your learning experience by sharing your feedback.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="What didn't you like about this content?"
            sx={{ mt: 2 }}
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialog({ open: false, contentId: null })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              handleFeedback(feedbackDialog.contentId, 'dislike', feedbackComment);
            }}
          >
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Roadmap;
