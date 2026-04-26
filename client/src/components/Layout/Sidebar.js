import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Typography
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Assessment as AssessmentIcon,
  Route as RouteIcon,
  MicNone as InterviewIcon,
  Person as PersonIcon,
  BarChart as AnalyticsIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Assessment', icon: <AssessmentIcon />, path: '/assessment' },
  { text: 'Learning Path', icon: <RouteIcon />, path: '/roadmap' },
  { text: 'Mock Interview', icon: <InterviewIcon />, path: '/interview' },
  { text: 'Analytics', icon: <AnalyticsIcon />, path: '/analytics' },
  { text: 'Profile', icon: <PersonIcon />, path: '/profile' }
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#f8f9fa',
          borderRight: '1px solid #e0e0e0'
        },
      }}
    >
      <Box sx={{ mt: 8, p: 2 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Welcome back,
          </Typography>
          <Typography variant="h6" color="primary" fontWeight="bold">
            {user?.profile?.firstName || 'Student'}
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <List>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'primary.light',
                    color: 'white',
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: location.pathname === item.path ? 600 : 400
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ p: 2, backgroundColor: 'primary.light', borderRadius: 2, color: 'white' }}>
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
            Learning Streak
          </Typography>
          <Typography variant="h4" fontWeight="bold">
            {user?.progress?.streakDays || 0}
          </Typography>
          <Typography variant="caption">
            days in a row
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;