import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  School,
  TrendingUp,
  Psychology,
  Groups
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Psychology color="primary" sx={{ fontSize: 40 }} />,
      title: 'AI-Powered Personalization',
      description: 'Get a customized learning path based on your assessment results and preferences.'
    },
    {
      icon: <School color="primary" sx={{ fontSize: 40 }} />,
      title: 'Comprehensive Content',
      description: 'Access videos, PDFs, articles, and interactive content all in one place.'
    },
    {
      icon: <TrendingUp color="primary" sx={{ fontSize: 40 }} />,
      title: 'Progress Tracking',
      description: 'Monitor your learning progress with detailed analytics and insights.'
    },
    {
      icon: <Groups color="primary" sx={{ fontSize: 40 }} />,
      title: 'Mock Interviews',
      description: 'Practice with AI-generated interview questions based on your resume.'
    }
  ];

  return (
    <Box>
      {/* Header */}
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'primary.main' }}>
            Aaroh AI
          </Typography>
          <Button color="primary" onClick={() => navigate('/login')} sx={{ mr: 1 }}>
            Login
          </Button>
          <Button variant="contained" onClick={() => navigate('/register')}>
            Get Started
          </Button>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center" mb={8}>
          <Typography variant="h2" component="h1" gutterBottom fontWeight="bold" color="primary.main">
            Personalized Learning for
          </Typography>
          <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
            Tier 2 & 3 Students
          </Typography>
          <Typography variant="h5" color="text.secondary" paragraph sx={{ maxWidth: 600, mx: 'auto', mt: 3 }}>
            Get AI-powered personalized roadmaps, unified learning resources, and mock interviews 
            to boost your career prospects.
          </Typography>
          <Box sx={{ mt: 4 }}>
            <Button 
              variant="contained" 
              size="large" 
              onClick={() => navigate('/register')}
              sx={{ mr: 2, px: 4, py: 1.5 }}
            >
              Start Learning Free
            </Button>
            <Button 
              variant="outlined" 
              size="large"
              onClick={() => navigate('/login')}
              sx={{ px: 4, py: 1.5 }}
            >
              Sign In
            </Button>
          </Box>
        </Box>

        {/* Features Section */}
        <Typography variant="h4" textAlign="center" gutterBottom fontWeight="bold" sx={{ mb: 6 }}>
          Why Choose Aaroh AI?
        </Typography>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    {feature.title}
                  </Typography>
                  <Typography color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Stats Section */}
        <Box sx={{ mt: 8, p: 4, backgroundColor: 'primary.main', borderRadius: 3, color: 'white', textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Join Thousands of Students
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Already improving their career prospects with personalized learning
          </Typography>
          <Grid container spacing={4} sx={{ mt: 2 }}>
            <Grid item xs={12} md={4}>
              <Typography variant="h3" fontWeight="bold">4.3Cr+</Typography>
              <Typography>Students in Higher Education</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h3" fontWeight="bold">32%</Typography>
              <Typography>Growth in Tier 2/3 Online Learning</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h3" fontWeight="bold">AI-Powered</Typography>
              <Typography>Personalized Learning Paths</Typography>
            </Grid>
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box textAlign="center" sx={{ mt: 8 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Ready to Transform Your Learning?
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Take our assessment and get your personalized roadmap in minutes.
          </Typography>
          <Button 
            variant="contained" 
            size="large" 
            onClick={() => navigate('/register')}
            sx={{ px: 6, py: 2, fontSize: '1.1rem' }}
          >
            Get Started Now
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default Landing;