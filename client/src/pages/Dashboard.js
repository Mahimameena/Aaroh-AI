import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip
} from '@mui/material';
import {
  TrendingUp,
  School,
  Timer,
  Assessment,
  PlayArrow,
  CheckCircle
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from 'react-query';
import axios from 'axios';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: dashboardData, isLoading } = useQuery(
    'dashboard',
    () => axios.get('/api/user/dashboard').then(res => res.data),
    { enabled: !!user }
  );

  if (isLoading) {
    return <Typography>Loading dashboard...</Typography>;
  }

  const stats = [
    {
      title: 'Completed Content',
      value: dashboardData?.progress?.completedContent || 0,
      total: dashboardData?.progress?.totalContent || 0,
      icon: <CheckCircle color="success" />,
      color: 'success.main'
    },
    {
      title: 'Study Time',
      value: `${Math.floor((dashboardData?.progress?.totalStudyTime || 0) / 60)}h`,
      subtitle: `${(dashboardData?.progress?.totalStudyTime || 0) % 60}m`,
      icon: <Timer color="primary" />,
      color: 'primary.main'
    },
    {
      title: 'Learning Streak',
      value: dashboardData?.progress?.streakDays || 0,
      subtitle: 'days',
      icon: <TrendingUp color="warning" />,
      color: 'warning.main'
    },
    {
      title: 'Completion Rate',
      value: `${Math.round(dashboardData?.progress?.completionRate || 0)}%`,
      icon: <School color="info" />,
      color: 'info.main'
    }
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Welcome back, {dashboardData?.user?.name || 'Student'}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Continue your learning journey and achieve your career goals.
      </Typography>

      {/* Quick Actions */}
      {!dashboardData?.user?.hasCompletedAssessment && (
        <Card sx={{ mb: 3, backgroundColor: 'primary.light', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  Complete Your Assessment
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Take our quick assessment to get your personalized learning roadmap
                </Typography>
              </Box>
              <Button 
                variant="contained" 
                color="secondary"
                onClick={() => navigate('/assessment')}
                startIcon={<Assessment />}
              >
                Start Assessment
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {stat.icon}
                  <Typography variant="h6" sx={{ ml: 1, fontWeight: 'bold' }}>
                    {stat.value}
                  </Typography>
                  {stat.subtitle && (
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      {stat.subtitle}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
                {stat.total && (
                  <LinearProgress 
                    variant="determinate" 
                    value={(stat.value / stat.total) * 100} 
                    sx={{ mt: 1 }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Current Roadmap */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Your Learning Path
              </Typography>
              
              {dashboardData?.progress?.currentRoadmap ? (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    {dashboardData.progress.currentRoadmap.title}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={dashboardData.progress.currentRoadmap.progress?.percentage || 0}
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {dashboardData.progress.currentRoadmap.progress?.completedItems || 0} of{' '}
                    {dashboardData.progress.currentRoadmap.progress?.totalItems || 0} modules completed
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={() => navigate('/roadmap')}
                    startIcon={<PlayArrow />}
                    sx={{ mt: 2 }}
                  >
                    Continue Learning
                  </Button>
                </Box>
              ) : (
                <Box textAlign="center" sx={{ py: 4 }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No active learning path found
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={() => navigate('/assessment')}
                    startIcon={<Assessment />}
                  >
                    Take Assessment
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Recent Activity
              </Typography>
              
              {dashboardData?.recentActivity?.length > 0 ? (
                <List dense>
                  {dashboardData.recentActivity.map((activity, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={activity.contentId?.title}
                        secondary={
                          <Chip 
                            label={activity.contentId?.type} 
                            size="small" 
                            variant="outlined"
                          />
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                  No recent activity
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Assessment Results */}
      {dashboardData?.assessmentResults?.completedAt && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Assessment Results
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" color="text.secondary">Overall Score</Typography>
                <Typography variant="h5" fontWeight="bold" color="primary">
                  {dashboardData.assessmentResults.domainScore}%
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" color="text.secondary">Strengths</Typography>
                <Box sx={{ mt: 1 }}>
                  {dashboardData.assessmentResults.strengths?.slice(0, 2).map((strength, index) => (
                    <Chip key={index} label={strength} size="small" color="success" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" color="text.secondary">Areas to Improve</Typography>
                <Box sx={{ mt: 1 }}>
                  {dashboardData.assessmentResults.skillGaps?.slice(0, 2).map((gap, index) => (
                    <Chip key={index} label={gap} size="small" color="warning" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Dashboard;