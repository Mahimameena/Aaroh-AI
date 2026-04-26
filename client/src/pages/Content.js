import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip,
  Rating,
  TextField,
  IconButton,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  Bookmark,
  BookmarkBorder,
  ThumbUp,
  ThumbDown,
  Schedule,
  CheckCircle,
  OpenInNew
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Content = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [interaction, setInteraction] = useState(null);
  const [fallbackResource, setFallbackResource] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [relatedVideosLoading, setRelatedVideosLoading] = useState(false);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(0);

  const fetchContent = useCallback(async () => {
    try {
      const response = await axios.get(`/api/content/${id}`);
      setContent(response.data.content);
      setInteraction(response.data.interaction);
      setNotes(response.data.interaction.notes || '');
      setRating(response.data.interaction.rating || 0);
    } catch (error) {
      console.error('Error fetching content:', error);
      toast.error('Failed to load content');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    const fetchFallbackResource = async () => {
      if (!content) return;

      const hasPrimaryMedia =
        (content.type === 'video' && content.url) ||
        (content.type === 'pdf' && content.url);

      if (hasPrimaryMedia) {
        setFallbackResource(null);
        return;
      }

      try {
        setFallbackLoading(true);
        const query = encodeURIComponent(content.topic || content.title || 'programming');
        const response = await axios.get(`/api/content/search/${query}`);
        const candidate = (response.data || []).find((item) => {
          if (!item?.url) return false;
          return item.type === 'video' || item.type === 'pdf';
        });
        setFallbackResource(candidate || null);
      } catch (error) {
        console.error('Error fetching fallback media:', error);
      } finally {
        setFallbackLoading(false);
      }
    };

    fetchFallbackResource();
  }, [content]);

  useEffect(() => {
    const fetchRelatedVideos = async () => {
      if (!content) return;

      try {
        setRelatedVideosLoading(true);
        const query = encodeURIComponent(content.topic || content.title || 'programming');
        const response = await axios.get(`/api/content/search/${query}`);
        const videos = (response.data || [])
          .filter((item) => item?.type === 'video' && item?.url)
          .filter((item) => getYoutubeEmbedUrl(item.url))
          .slice(0, 3);
        setRelatedVideos(videos);
      } catch (error) {
        console.error('Error fetching related videos:', error);
        setRelatedVideos([]);
      } finally {
        setRelatedVideosLoading(false);
      }
    };

    fetchRelatedVideos();
  }, [content]);

  const updateInteraction = async (updates) => {
    try {
      await axios.post(`/api/content/${id}/interaction`, updates);
      setInteraction(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('Error updating interaction:', error);
      toast.error('Failed to update progress');
    }
  };

  const handleBookmark = () => {
    const newBookmarked = !interaction.bookmarked;
    updateInteraction({ bookmarked: newBookmarked });
    toast.success(newBookmarked ? 'Bookmarked!' : 'Bookmark removed');
  };

  const handleLike = (liked) => {
    updateInteraction({ liked });
    toast.success(liked ? 'Liked!' : 'Disliked');
  };

  const handleComplete = () => {
    updateInteraction({ 
      status: 'completed',
      progress: 100,
      timeSpent: 30 // Default time spent
    });
    toast.success('Content completed!');
  };

  const handleRatingChange = (newRating) => {
    setRating(newRating);
    updateInteraction({ rating: newRating });
    toast.success('Rating submitted!');
  };

  const handleNotesChange = (event) => {
    setNotes(event.target.value);
  };

  const saveNotes = () => {
    updateInteraction({ notes });
    toast.success('Notes saved!');
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading content...</Typography>
      </Container>
    );
  }

  if (!content) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Content not found</Alert>
      </Container>
    );
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'error';
      default: return 'default';
    }
  };

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase();
      const isYoutubeHost =
        host.includes('youtube.com') || host.includes('youtu.be') || host.includes('youtube-nocookie.com');

      if (!isYoutubeHost) return null;

      const shortMatch = parsed.pathname.match(/^\/([a-zA-Z0-9_-]{6,})/);
      if (host.includes('youtu.be') && shortMatch?.[1]) {
        return `https://www.youtube.com/embed/${shortMatch[1]}`;
      }

      const watchId = parsed.searchParams.get('v');
      if (watchId) return `https://www.youtube.com/embed/${watchId}`;

      const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{6,})/);
      if (shortsMatch?.[1]) return `https://www.youtube.com/embed/${shortsMatch[1]}`;

      const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{6,})/);
      if (embedMatch?.[1]) return `https://www.youtube.com/embed/${embedMatch[1]}`;

      return null;
    } catch {
      return null;
    }
  };

  const isPdfUrl = (url = '') => /\.pdf($|\?)/i.test(url);

  const renderMediaBlock = (mediaContent, title = 'Learning Content') => {
    if (!mediaContent?.url) return null;

    const embedUrl = getYoutubeEmbedUrl(mediaContent.url);
    const pdfFrameUrl = isPdfUrl(mediaContent.url)
      ? mediaContent.url
      : `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(mediaContent.url)}`;

    if (mediaContent.type === 'video') {
      return (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>{title}</Typography>
          {embedUrl ? (
            <Box
              component="iframe"
              src={embedUrl}
              title={mediaContent.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              sx={{
                width: '100%',
                minHeight: { xs: 220, md: 420 },
                border: 0,
                borderRadius: 1
              }}
            />
          ) : (
            <Alert severity="info" sx={{ mb: 2 }}>
              Embedded video is unavailable for this link.
            </Alert>
          )}
          <Button
            variant="outlined"
            startIcon={<OpenInNew />}
            href={mediaContent.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ mt: 2 }}
          >
            Open Video
          </Button>
        </Box>
      );
    }

    if (mediaContent.type === 'pdf') {
      return (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>{title}</Typography>
          {mediaContent.content && (
            <Box
              sx={{
                p: 3,
                backgroundColor: 'grey.50',
                borderRadius: 1,
                mb: 2
              }}
            >
              <Typography>{mediaContent.content}</Typography>
            </Box>
          )}
          <Box
            component="iframe"
            src={pdfFrameUrl}
            title={mediaContent.title}
            sx={{
              width: '100%',
              minHeight: { xs: 320, md: 600 },
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1
            }}
          />
          <Button
            variant="outlined"
            startIcon={<OpenInNew />}
            href={mediaContent.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ mt: 2 }}
          >
            Open PDF
          </Button>
        </Box>
      );
    }

    return null;
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
              {content.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {content.description}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip label={content.type} variant="outlined" />
              <Chip 
                label={content.difficulty} 
                color={getDifficultyColor(content.difficulty)}
              />
              <Chip 
                icon={<Schedule />}
                label={`${content.duration} min`} 
                variant="outlined"
              />
              <Chip label={content.topic} color="primary" variant="outlined" />
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={handleBookmark} color={interaction?.bookmarked ? 'primary' : 'default'}>
              {interaction?.bookmarked ? <Bookmark /> : <BookmarkBorder />}
            </IconButton>
            <IconButton onClick={() => handleLike(true)} color={interaction?.liked === true ? 'success' : 'default'}>
              <ThumbUp />
            </IconButton>
            <IconButton onClick={() => handleLike(false)} color={interaction?.liked === false ? 'error' : 'default'}>
              <ThumbDown />
            </IconButton>
          </Box>
        </Box>

        {/* Progress */}
        {interaction?.progress > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Progress: {interaction.progress}%
            </Typography>
            <LinearProgress variant="determinate" value={interaction.progress} />
          </Box>
        )}
      </Box>

      {/* Content Display */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          {content.type === 'video' && content.url && renderMediaBlock(content, 'Video Content')}

          {content.type === 'pdf' && content.url && renderMediaBlock(content, 'PDF Content')}

          {content.type === 'article' && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>Article</Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                {content.content || 'Article content would be displayed here'}
              </Typography>
            </Box>
          )}

          {content.type === 'quiz' && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>Interactive Quiz</Typography>
              <Alert severity="info">
                Quiz interface would be implemented here with interactive questions and immediate feedback.
              </Alert>
            </Box>
          )}

          {fallbackLoading && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Finding a real video/PDF for this topic...
            </Alert>
          )}

          {fallbackResource && (
            <Box sx={{ mt: 1 }}>
              {renderMediaBlock(fallbackResource, `Suggested ${fallbackResource.type === 'video' ? 'Video' : 'PDF'} For This Topic`)}
            </Box>
          )}

          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Watch Now</Typography>
            {relatedVideosLoading && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Loading videos for this topic...
              </Alert>
            )}
            {!relatedVideosLoading && relatedVideos.length === 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                No embedded videos found for this topic yet. Click "Update Roadmap" and reopen this module.
              </Alert>
            )}
            {relatedVideos.length > 0 && (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                {relatedVideos.map((video) => (
                  <Card key={video._id || video.url} variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                        {video.title}
                      </Typography>
                      <Box
                        component="iframe"
                        src={getYoutubeEmbedUrl(video.url)}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        sx={{
                          width: '100%',
                          minHeight: { xs: 220, md: 260 },
                          border: 0,
                          borderRadius: 1
                        }}
                      />
                      <Button
                        variant="text"
                        startIcon={<OpenInNew />}
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ mt: 1, px: 0 }}
                      >
                        Open on YouTube
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Box>

          {/* Learning Outcomes */}
          {content.learningOutcomes && content.learningOutcomes.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>Learning Outcomes</Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                {content.learningOutcomes.map((outcome, index) => (
                  <Typography component="li" key={index} variant="body2" sx={{ mb: 0.5 }}>
                    {outcome}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Actions</Typography>
            {interaction?.status !== 'completed' && (
              <Button
                variant="contained"
                startIcon={<CheckCircle />}
                onClick={handleComplete}
                color="success"
              >
                Mark as Complete
              </Button>
            )}
          </Box>

          {/* Rating */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>Rate this content:</Typography>
            <Rating
              value={rating}
              onChange={(event, newValue) => handleRatingChange(newValue)}
              size="large"
            />
          </Box>

          {/* Notes */}
          <Box>
            <Typography variant="subtitle1" gutterBottom>Personal Notes:</Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              value={notes}
              onChange={handleNotesChange}
              placeholder="Add your notes about this content..."
              sx={{ mb: 2 }}
            />
            <Button variant="outlined" onClick={saveNotes}>
              Save Notes
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Button variant="outlined" onClick={() => navigate('/roadmap')}>
          Back to Roadmap
        </Button>
        <Button variant="contained" onClick={() => navigate('/roadmap')}>
          Continue Learning
        </Button>
      </Box>
    </Container>
  );
};

export default Content;
