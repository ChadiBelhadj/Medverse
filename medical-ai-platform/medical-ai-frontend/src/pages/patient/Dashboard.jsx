import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemIcon,
  ListItemText,
  Container,
  Grid,
  Paper,
  Button,
  Avatar,
  Card,
  CardContent,
  Fade,
  Chip,
  CircularProgress,
  useTheme,
  alpha,
  Badge,
  Stack,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  MedicalServices as MedicalServicesIcon,
  CalendarToday as CalendarIcon,
  Chat as ChatIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  ExitToApp as LogoutIcon,
  HealthAndSafety,
  Favorite,
  LocalHospital,
  Science,
  Medication,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import AIAnalysis from './AIAnalysis';
import Overview from './Overview';
import Appointments from './Appointments';
import LabResults from './LabResults';
import ChatWithAI from './ChatWithAI';
import MyHealth from './MyHealth';
import Settings from './Settings';

const drawerWidth = 240;

const PatientDashboard = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const location = useLocation();
  const isMainDashboard = location.pathname === '/patient' || location.pathname === '/patient/';
  
  // Extract the current path to highlight the active menu item
  const currentPath = location.pathname.split('/')[2] || '';

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '' },
    { text: 'My Health', icon: <MedicalServicesIcon />, path: 'health' },
    { text: 'Appointments', icon: <CalendarIcon />, path: 'appointments' },
    { text: 'Lab Results', icon: <AssessmentIcon />, path: 'lab-results' },
    { text: 'AI Analysis', icon: <Science />, path: 'ai-analysis' },
    { text: 'Chat with AI', icon: <ChatIcon />, path: 'chat' },
    { text: 'Settings', icon: <SettingsIcon />, path: 'settings' },
  ];

  const drawer = (
    <Box sx={{ 
      height: '100%', 
      background: `linear-gradient(to bottom, ${theme.palette.primary.main}, ${alpha(theme.palette.primary.dark, 0.9)})`, 
      color: 'white' 
    }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <Avatar 
          sx={{ 
            width: 70, 
            height: 70, 
            mb: 2,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
          src={user?.profilePic} 
        />
        <Typography variant="h6" align="center" fontWeight="bold" gutterBottom noWrap component="div">
          {user?.firstName || 'Sarah'} {user?.lastName || 'Parker'}
        </Typography>
        <Chip 
          label="Patient" 
          size="small" 
          sx={{ 
            bgcolor: alpha('#fff', 0.2), 
            color: 'white',
            '& .MuiChip-label': { px: 2 }
          }} 
        />
      </Box>
      <Divider sx={{ bgcolor: alpha('#fff', 0.2) }} />
      <List sx={{ px: 1, mt: 2 }}>
        {menuItems.map((item) => {
          // Check if this menu item is active
          const isActive = currentPath === item.path;
          
          return (
            <ListItem
              button
              key={item.text}
              onClick={() => navigate(`/patient/${item.path}`)}
              sx={{ 
                py: 1.2,
                pl: 2,
                borderRadius: 2,
                mb: 0.5,
                position: 'relative',
                overflow: 'hidden',
                '&:hover': { 
                  bgcolor: alpha('#fff', 0.1)
                }
              }}
            >
              {isActive && (
                <Box 
                  sx={{ 
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '100%',
                    bgcolor: alpha('#fff', 0.1),
                    borderRadius: 2,
                    zIndex: 0
                  }} 
                />
              )}
              <ListItemIcon sx={{ 
                color: isActive ? '#fff' : alpha('#fff', 0.7), 
                position: 'relative',
                zIndex: 1,
                minWidth: 40 
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontWeight: isActive ? 'bold' : 'normal',
                  position: 'relative',
                  zIndex: 1
                }}
              />
              {isActive && (
                <Box 
                  sx={{ 
                    width: 4, 
                    height: 20, 
                    bgcolor: '#fff', 
                    borderRadius: 4, 
                    position: 'absolute',
                    left: 0,
                    zIndex: 1
                  }} 
                />
              )}
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ mt: 'auto' }} />
      <Divider sx={{ bgcolor: alpha('#fff', 0.2) }} />
      <List>
        <ListItem 
          button 
          onClick={handleLogout}
          sx={{ 
            py: 1.5,
            '&:hover': { 
              bgcolor: alpha('#fff', 0.1)
            }
          }}
        >
          <ListItemIcon sx={{ color: alpha('#fff', 0.7), minWidth: 40 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Patient Health Dashboard
          </Typography>
          <Badge badgeContent={3} color="error" sx={{ mr: 2 }}>
            <NotificationsIcon color="action" />
          </Badge>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              border: 'none',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          bgcolor: '#121212',
          minHeight: '100vh',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -100,
            right: -100,
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.15)} 0%, transparent 70%)`,
            zIndex: 0,
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: -100,
            left: -100,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.12)} 0%, transparent 70%)`,
            zIndex: 0,
          }
        }}
      >
        <Toolbar />
        <Container maxWidth="lg" sx={{ mt: 3, mb: 4, position: 'relative', zIndex: 1 }}>
          <Box sx={{ mb: 4 }}>
            <Typography 
              variant="h4" 
              fontWeight="bold" 
              gutterBottom 
              sx={{ 
                color: 'white',
                display: 'inline-block',
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -5,
                  left: 0,
                  width: '40%',
                  height: 4,
                  background: `linear-gradient(to right, ${theme.palette.primary.main}, ${alpha(theme.palette.primary.main, 0)})`,
                  borderRadius: 2,
                }
              }}
            >
              Hello, {user?.firstName || 'Sarah'}
            </Typography>
            <Box display="flex" alignItems="center" sx={{ mt: 2 }}>
              <Typography 
                variant="body1" 
                color="rgba(255, 255, 255, 0.7)"
                sx={{
                  background: `linear-gradient(90deg, rgba(255,255,255,0.9), rgba(255,255,255,0.6))`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 'medium'
                }}
              >
                Here's a summary of your health information
              </Typography>
              <Box 
                sx={{ 
                  ml: 2, 
                  px: 1.5, 
                  py: 0.5, 
                  bgcolor: alpha(theme.palette.primary.main, 0.2), 
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <HealthAndSafety fontSize="small" sx={{ color: theme.palette.primary.light, mr: 0.5 }} />
                <Typography variant="caption" color={theme.palette.primary.light} fontWeight="medium">
                  Health Dashboard
                </Typography>
              </Box>
            </Box>
          </Box>
          
          {isMainDashboard && (
            <Fade in={true} timeout={900}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Card 
                    elevation={0}
                    sx={{ 
                      borderRadius: 4,
                      backgroundColor: '#1E1E1E',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
                      }
                    }}
                  >
                    <Box 
                      sx={{ 
                        height: 8, 
                        width: '100%', 
                        background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})` 
                      }} 
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                          Upcoming Appointments
                        </Typography>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.2) }}>
                          <CalendarIcon sx={{ color: theme.palette.primary.main }} />
                        </Avatar>
                      </Box>
                      
                      <Typography variant="h3" fontWeight="bold" color="primary.main" gutterBottom>
                        2
                      </Typography>
                      
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={12}>
                          <Card variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#2A2A2A', borderColor: 'rgba(255,255,255,0.1)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <LocalHospital sx={{ color: 'primary.main', mr: 1 }} />
                              <Box>
                                <Typography variant="body2" fontWeight="medium" sx={{ color: 'white' }}>Dr. Smith</Typography>
                                <Typography variant="caption" color="rgba(255,255,255,0.6)">March 25, 10:00 AM</Typography>
                              </Box>
                              <Chip size="small" label="Cardiology" sx={{ ml: 'auto', bgcolor: alpha(theme.palette.primary.main, 0.2), color: theme.palette.primary.light }} />
                            </Box>
                          </Card>
                        </Grid>
                        <Grid item xs={12}>
                          <Card variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#2A2A2A', borderColor: 'rgba(255,255,255,0.1)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Science sx={{ color: 'primary.main', mr: 1 }} />
                              <Box>
                                <Typography variant="body2" fontWeight="medium" sx={{ color: 'white' }}>Lab Test</Typography>
                                <Typography variant="caption" color="rgba(255,255,255,0.6)">March 30, 09:15 AM</Typography>
                              </Box>
                              <Chip size="small" label="Blood Work" sx={{ ml: 'auto', bgcolor: alpha(theme.palette.primary.main, 0.2), color: theme.palette.primary.light }} />
                            </Box>
                          </Card>
                        </Grid>
                      </Grid>
                      
                      <Button
                        variant="outlined"
                        fullWidth
                        sx={{ borderRadius: 2, mt: 1, borderColor: alpha(theme.palette.primary.main, 0.5), color: theme.palette.primary.light }}
                        onClick={() => navigate('/patient/appointments')}
                      >
                        View Schedule
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card 
                    elevation={0}
                    sx={{ 
                      borderRadius: 4,
                      backgroundColor: '#1E1E1E',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
                      }
                    }}
                  >
                    <Box 
                      sx={{ 
                        height: 8, 
                        width: '100%', 
                        background: `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.success.light})` 
                      }} 
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                          Recent Lab Results
                        </Typography>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.2) }}>
                          <AssessmentIcon sx={{ color: theme.palette.success.main }} />
                        </Avatar>
                      </Box>
                      
                      <Typography variant="h3" fontWeight="bold" color="success.main" gutterBottom>
                        3
                      </Typography>
                      
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Cholesterol</Typography>
                          <Typography variant="body2" fontWeight="medium" color="success.main">Normal</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Blood Sugar</Typography>
                          <Typography variant="body2" fontWeight="medium" color="success.main">Normal</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>Vitamin D</Typography>
                          <Typography variant="body2" fontWeight="medium" color="warning.main">Low</Typography>
                        </Box>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                        <CircularProgress 
                          variant="determinate" 
                          value={85} 
                          size={60}
                          thickness={5}
                          sx={{ 
                            color: theme.palette.success.main,
                            mr: 2
                          }} 
                        />
                        <Box>
                          <Typography variant="h6" fontWeight="bold">85%</Typography>
                          <Typography variant="caption" color="text.secondary">Health Score</Typography>
                        </Box>
                      </Box>
                      
                      <Button
                        variant="outlined"
                        color="success"
                        fullWidth
                        sx={{ borderRadius: 2, mt: 1 }}
                        onClick={() => navigate('/patient/lab-results')}
                      >
                        View Results
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card 
                    elevation={0}
                    sx={{ 
                      borderRadius: 4,
                      backgroundColor: '#1E1E1E',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
                      }
                    }}
                  >
                    <Box 
                      sx={{ 
                        height: 8, 
                        width: '100%', 
                        background: `linear-gradient(90deg, ${theme.palette.info.main}, ${theme.palette.info.light})` 
                      }} 
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                          AI Health Insights
                        </Typography>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.2) }}>
                          <ChatIcon sx={{ color: theme.palette.info.main }} />
                        </Avatar>
                      </Box>
                      
                      <Typography variant="h3" fontWeight="bold" color="info.main" gutterBottom>
                        5
                      </Typography>
                      
                      <Box sx={{ mb: 3 }}>
                        <Stack spacing={1.5}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar
                              sx={{ 
                                width: 26, 
                                height: 26, 
                                mr: 1, 
                                bgcolor: alpha(theme.palette.info.main, 0.1) 
                              }}
                            >
                              <Medication sx={{ fontSize: 16, color: theme.palette.info.main }} />
                            </Avatar>
                            <Typography variant="body2">
                              Increase vitamin D intake
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar
                              sx={{ 
                                width: 26, 
                                height: 26, 
                                mr: 1, 
                                bgcolor: alpha(theme.palette.info.main, 0.1) 
                              }}
                            >
                              <Favorite sx={{ fontSize: 16, color: theme.palette.info.main }} />
                            </Avatar>
                            <Typography variant="body2">
                              30 min daily cardio recommended
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar
                              sx={{ 
                                width: 26, 
                                height: 26, 
                                mr: 1, 
                                bgcolor: alpha(theme.palette.info.main, 0.1) 
                              }}
                            >
                              <Science sx={{ fontSize: 16, color: theme.palette.info.main }} />
                            </Avatar>
                            <Typography variant="body2">
                              Schedule follow-up blood work
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                      
                      <Button
                        variant="outlined"
                        color="info"
                        fullWidth
                        sx={{ borderRadius: 2, mt: 1 }}
                        onClick={() => navigate('/patient/ai-analysis')}
                      >
                        AI Analysis
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Fade>
          )}
        </Container>
        <Routes>
          <Route path="" element={<Overview />} />
          <Route path="health" element={<MyHealth />} />
          <Route path="ai-analysis" element={<AIAnalysis />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="lab-results" element={<LabResults />} />
          <Route path="chat" element={<ChatWithAI />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </Box>
    </Box>
  );
};

export default PatientDashboard; 