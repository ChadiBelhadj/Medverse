import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import AIAnalysis from './AIAnalysis';
import ReportsPage from './ReportsPage';
import Settings from './Settings';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Image as ImageIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Message as MessageIcon,
  Settings as SettingsIcon,
  ArrowUpward,
  ArrowDownward,
  TrendingUp,
  Person,
  LocalHospital,
  Event,
  Notifications,
  InsertChart,
  CheckCircle as CheckCircleIcon,
  Warning,
  DonutLarge,
  MoreVert,
  HealthAndSafety,
  Healing,
  Favorite,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  CardHeader,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  LinearProgress,
  Chip,
  Button,
  Paper,
  IconButton,
  Stack,
  useTheme,
  alpha,
  Tooltip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Container,
  CircularProgress,
  Dialog,
} from '@mui/material';
import DashboardLayout from '../../components/DashboardLayout';
import { styled, keyframes } from '@mui/material/styles';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, BarChart, Bar, AreaChart, Area } from 'recharts';
import { CloudUpload } from '@mui/icons-material';
import PatientsPage from './PatientsPage';

// Pulse animation
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(32, 107, 196, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(32, 107, 196, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(32, 107, 196, 0);
  }
`;

// Styled components with enhanced effects
const StatsCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: 16,
  transition: 'transform 0.3s, box-shadow 0.3s',
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  boxShadow: `0 10px 30px -5px ${alpha(theme.palette.common.black, 0.25)}`,
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: `0 20px 40px -10px ${alpha(theme.palette.common.black, 0.4)}`,
  },
}));

const VisuallyStyledBox = styled(Box)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: `0 20px 40px -15px ${alpha(theme.palette.common.black, 0.25)}`,
  overflow: 'hidden',
  background: theme.palette.background.paper,
  transition: 'transform 0.4s, box-shadow 0.4s',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: `0 30px 60px -15px ${alpha(theme.palette.common.black, 0.35)}`,
  },
}));

const GradientAvatar = styled(Avatar)(({ theme, color = 'primary' }) => ({
  background: color === 'primary' 
    ? `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`
    : color === 'secondary'
    ? `linear-gradient(135deg, ${theme.palette.secondary.light} 0%, ${theme.palette.secondary.main} 100%)`
    : color === 'success'
    ? `linear-gradient(135deg, ${theme.palette.success.light} 0%, ${theme.palette.success.main} 100%)`
    : color === 'warning'
    ? `linear-gradient(135deg, ${theme.palette.warning.light} 0%, ${theme.palette.warning.main} 100%)`
    : color === 'info'
    ? `linear-gradient(135deg, ${theme.palette.info.light} 0%, ${theme.palette.info.main} 100%)`
    : `linear-gradient(135deg, ${theme.palette.grey[400]} 0%, ${theme.palette.grey[700]} 100%)`,
  boxShadow: `0 8px 16px -2px ${alpha(theme.palette.primary.main, 0.25)}`,
  border: `2px solid ${theme.palette.background.paper}`,
}));

const WelcomeBanner = styled(Paper)(({ theme }) => ({
  background: `linear-gradient(120deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
  borderRadius: 24,
  padding: theme.spacing(3),
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: `0 20px 50px -12px ${alpha(theme.palette.primary.main, 0.6)}`,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: `radial-gradient(circle at 20% 150%, ${alpha(theme.palette.common.white, 0.2)} 0%, transparent 60%)`,
  },
}));

const PulseIconButton = styled(IconButton)(({ theme }) => ({
  animation: `${pulse} 2s infinite`,
  background: theme.palette.background.paper,
  boxShadow: `0 4px 12px ${alpha(theme.palette.common.black, 0.15)}`,
  '&:hover': {
    background: alpha(theme.palette.background.paper, 0.9),
  }
}));

interface ActivityItem {
  id: number;
  type: string;
  name: string;
  time: string;
  date: string;
  status: 'completed' | 'pending' | 'upcoming';
}

interface AppointmentItem {
  id: number;
  patient: string;
  time: string;
  date: string;
  reason: string;
  avatar: string;
}

interface AgeGroup {
  name: string;
  value: number;
}

// Placeholder for doctor Overview component with beautiful design
const Overview = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  // Enhanced color palette for charts
  const COLORS = [
    '#3366FF', '#00C6FF', '#00E396', '#FFC107', '#FF5722',
    '#9C27B0', '#673AB7', '#2196F3', '#FF9800', '#4CAF50'
  ];
  
  // Enhanced color gradient for all charts
  const chartGradientDef = (id: string, color: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
      <stop offset="95%" stopColor={color} stopOpacity={0.2}/>
    </linearGradient>
  );
  
  // Mock data for charts and stats
  const patientStats = {
    total: 248,
    newToday: 12,
    increase: 8.2,
  };
  
  const appointmentStats = {
    total: 42,
    today: 8,
    tomorrow: 11,
    pending: 24,
  };
  
  const diagnosisStats = {
    total: 187,
    pending: 24,
    completed: 163,
  };
  
  const recentActivities = [
    { id: 1, type: 'appointment', name: 'Sarah Johnson', time: '09:30 AM', date: 'Today', status: 'completed' },
    { id: 2, type: 'report', name: 'James Wilson', time: '11:00 AM', date: 'Today', status: 'pending' },
    { id: 3, type: 'analysis', name: 'Emily Davis', time: '02:15 PM', date: 'Today', status: 'completed' },
    { id: 4, type: 'appointment', name: 'Michael Brown', time: '04:30 PM', date: 'Today', status: 'upcoming' },
    { id: 5, type: 'appointment', name: 'Emma Martinez', time: '10:45 AM', date: 'Tomorrow', status: 'upcoming' },
  ];
  
  const upcomingAppointments = [
    { id: 1, patient: 'Sarah Johnson', time: '09:30 AM', date: 'Today', reason: 'Follow-up', avatar: '/avatars/patient1.jpg' },
    { id: 2, patient: 'Michael Brown', time: '04:30 PM', date: 'Today', reason: 'Consultation', avatar: '/avatars/patient2.jpg' },
    { id: 3, patient: 'Emma Martinez', time: '10:45 AM', date: 'Tomorrow', reason: 'Check-up', avatar: '/avatars/patient3.jpg' },
    { id: 4, patient: 'Robert Smith', time: '02:15 PM', date: 'Tomorrow', reason: 'Test Results', avatar: '/avatars/patient4.jpg' },
  ];
  
  const patientsByAge = [
    { name: '0-18', value: 45 },
    { name: '19-35', value: 78 },
    { name: '36-50', value: 62 },
    { name: '51-65', value: 42 },
    { name: '65+', value: 21 },
  ];
  
  const diagnosisData = [
    { month: 'Jan', cardiology: 12, neurology: 8, orthopedic: 5 },
    { month: 'Feb', cardiology: 15, neurology: 10, orthopedic: 8 },
    { month: 'Mar', cardiology: 18, neurology: 12, orthopedic: 10 },
    { month: 'Apr', cardiology: 14, neurology: 9, orthopedic: 7 },
    { month: 'May', cardiology: 21, neurology: 14, orthopedic: 12 },
    { month: 'Jun', cardiology: 25, neurology: 16, orthopedic: 15 },
  ];
  
  const patientTrends = [
    { name: 'Week 1', patients: 32 },
    { name: 'Week 2', patients: 40 },
    { name: 'Week 3', patients: 35 },
    { name: 'Week 4', patients: 48 },
    { name: 'Week 5', patients: 52 },
    { name: 'Week 6', patients: 58 },
  ];
  
  const statusColors = {
    completed: theme.palette.success.main,
    pending: theme.palette.warning.main,
    upcoming: theme.palette.info.main,
  };
  
  // Ajout de l'état pour la vue du graphique
  const [trendView, setTrendView] = useState<'week' | 'month'>('week');

  // Données mensuelles pour le graphique
  const patientTrendsMonth = [
    { name: 'Janvier', patients: 120 },
    { name: 'Février', patients: 135 },
    { name: 'Mars', patients: 150 },
    { name: 'Avril', patients: 142 },
    { name: 'Mai', patients: 160 },
    { name: 'Juin', patients: 175 },
    { name: 'Juillet', patients: 180 },
    { name: 'Août', patients: 170 },
    { name: 'Sept.', patients: 165 },
    { name: 'Oct.', patients: 158 },
    { name: 'Nov.', patients: 148 },
    { name: 'Déc.', patients: 155 },
  ];
  
  useEffect(() => {
    // Animation effect for the dashboard
    const animateItems = () => {
      const items = document.querySelectorAll('.animate-item');
      items.forEach((item, index) => {
        setTimeout(() => {
          (item as HTMLElement).style.opacity = '1';
          (item as HTMLElement).style.transform = 'translateY(0)';
        }, 100 * index);
      });
    };
    
    animateItems();
  }, []);
  
  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Welcome Banner */}
        <Grid item xs={12} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <WelcomeBanner>
            <Box sx={{ flexGrow: 1, position: 'relative', zIndex: 2 }}>
              <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: 'white', textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
                Bonjour, Dr. Martin
              </Typography>
              <Typography variant="subtitle1" sx={{ color: alpha('#fff', 0.9), mb: 3 }}>
                Vous avez <Box component="span" sx={{ fontWeight: 'bold' }}>{appointmentStats.today} consultations</Box> aujourd'hui 
                et <Box component="span" sx={{ fontWeight: 'bold' }}>{appointmentStats.pending} résultats</Box> d'analyses en attente.
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button 
                  variant="contained" 
                  startIcon={<Event />}
                  sx={{ 
                    bgcolor: 'white', 
                    color: theme.palette.primary.main,
                    fontWeight: 'bold',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                    '&:hover': {
                      bgcolor: alpha('#fff', 0.9),
                      boxShadow: '0 12px 20px rgba(0,0,0,0.15)',
                    }
                  }}
                  onClick={() => navigate('/doctor/patients')}
                >
                  Voir les patients
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<AssessmentIcon />}
                  sx={{ 
                    color: 'white', 
                    borderColor: alpha('#fff', 0.5),
                    '&:hover': {
                      borderColor: '#fff',
                      bgcolor: alpha('#fff', 0.1)
                    }
                  }}
                  onClick={() => navigate('/doctor/ai-analysis')}
                >
                  Ai analysis
                </Button>
              </Stack>
            </Box>
            <Avatar 
              sx={{ 
                width: 110, 
                height: 110, 
                border: '4px solid white',
                boxShadow: '0 12px 24px rgba(0,0,0,0.2)',
                position: 'relative',
                zIndex: 2
              }}
              src="/avatars/doctor.jpg"
            >
              <Person fontSize="large" />
            </Avatar>
          </WelcomeBanner>
        </Grid>

        {/* Stat Cards Row */}
        <Grid item xs={12} md={4} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <StatsCard>
            <CardContent sx={{ p: 3, position: 'relative' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GradientAvatar sx={{ width: 56, height: 56, mr: 2 }} color="primary">
                  <PeopleIcon />
                </GradientAvatar>
                <Typography variant="subtitle1" color="text.secondary" fontWeight="medium">
                  NB<br />patients
                </Typography>
              </Box>
              
              <Typography variant="h2" fontWeight="bold" color="primary" sx={{ mt: 1, mb: 1, ml: 2 }}>
                {patientStats.total}
              </Typography>
              
              <Box sx={{ position: 'absolute', right: 16, top: 16 }}>
                <Chip 
                  icon={<CloseIcon fontSize="small" />} 
                  label="Tous les patients" 
                  size="small" 
                  sx={{ 
                    borderRadius: 4, 
                    fontWeight: 'medium',
                    background: alpha(theme.palette.primary.main, 0.15),
                    color: theme.palette.primary.main,
                    '& .MuiChip-icon': { color: theme.palette.primary.main }
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} md={4} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <GradientAvatar sx={{ width: 56, height: 56 }} color="secondary">
                  <Event />
                </GradientAvatar>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 'medium' }}>
                    Consultations
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="secondary" sx={{ mt: 0.5, mb: 0.5 }}>
                    {appointmentStats.total}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Chip 
                  icon={<Event fontSize="small" />} 
                  label={`${appointmentStats.today} aujourd'hui`} 
                  size="small" 
                  sx={{ 
                    borderRadius: 8, 
                    fontWeight: 'bold',
                    background: alpha(theme.palette.info.main, 0.15),
                    color: theme.palette.info.dark,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.info.main, 0.2)}`
                  }}
                />
                <Chip 
                  icon={<Event fontSize="small" />} 
                  label={`${appointmentStats.tomorrow} demain`} 
                  size="small" 
                  sx={{ 
                    borderRadius: 8, 
                    fontWeight: 'bold',
                    background: alpha(theme.palette.warning.main, 0.15),
                    color: theme.palette.warning.dark,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.warning.main, 0.2)}`
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} md={4} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <GradientAvatar sx={{ width: 56, height: 56 }} color="success">
                  <InsertChart />
                </GradientAvatar>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 'medium' }}>
                    Diagnostics
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main" sx={{ mt: 0.5, mb: 0.5 }}>
                    {diagnosisStats.total}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                    Complétés
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    {diagnosisStats.completed}
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(diagnosisStats.completed / diagnosisStats.total) * 100} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 4, 
                    mt: 1, 
                    mb: 1,
                    background: alpha(theme.palette.success.main, 0.15),
                    '& .MuiLinearProgress-bar': {
                      background: `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.success.light})`,
                      borderRadius: 4,
                    }
                  }}
                />
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                    En attente
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="warning.main">
                    {diagnosisStats.pending}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>

        {/* Charts Row */}
        <Grid item xs={12} md={8} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <VisuallyStyledBox sx={{ height: '100%' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight="bold" color="primary">
                Tendances des diagnostics par spécialité
              </Typography>
              <PulseIconButton size="small">
                <DonutLarge fontSize="small" color="primary" />
              </PulseIconButton>
            </Box>
            <Divider />
            <Box sx={{ p: 2, height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={diagnosisData}
                  margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
                >
                  <defs>
                    {chartGradientDef("colorCardiology", COLORS[0])}
                    {chartGradientDef("colorNeurology", COLORS[1])}
                    {chartGradientDef("colorOrthopedic", COLORS[2])}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.2) }}
                  />
                  <YAxis 
                    tick={{ fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.2) }}
                  />
                  <RechartsTooltip 
                    contentStyle={{ 
                      backgroundColor: theme.palette.background.paper,
                      borderRadius: 8,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.15)}`,
                      border: 'none'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="cardiology" 
                    stroke={COLORS[0]} 
                    fillOpacity={1} 
                    fill="url(#colorCardiology)" 
                    activeDot={{ r: 8, strokeWidth: 0, fill: COLORS[0] }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="neurology" 
                    stroke={COLORS[1]} 
                    fillOpacity={1} 
                    fill="url(#colorNeurology)"
                    activeDot={{ r: 8, strokeWidth: 0, fill: COLORS[1] }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="orthopedic" 
                    stroke={COLORS[2]} 
                    fillOpacity={1} 
                    fill="url(#colorOrthopedic)"
                    activeDot={{ r: 8, strokeWidth: 0, fill: COLORS[2] }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </VisuallyStyledBox>
        </Grid>
        
        <Grid item xs={12} md={4} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <VisuallyStyledBox sx={{ height: '100%' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight="bold" color="primary">
                Patients par âge
              </Typography>
              <PulseIconButton size="small">
                <DonutLarge fontSize="small" color="primary" />
              </PulseIconButton>
            </Box>
            <Divider />
            <Box sx={{ height: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={patientsByAge}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: { name: string; percent: number }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    innerRadius={50}
                    fill="#8884d8"
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {patientsByAge.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                        stroke={theme.palette.background.paper}
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1, px: 2 }}>
                {patientsByAge.map((entry, index) => (
                  <Chip
                    key={`legend-${index}`}
                    label={`${entry.name}: ${entry.value}`}
                    size="small"
                    sx={{ 
                      bgcolor: alpha(COLORS[index % COLORS.length], 0.2), 
                      color: COLORS[index % COLORS.length],
                      border: `1px solid ${COLORS[index % COLORS.length]}`,
                      fontWeight: 'bold'
                    }}
                  />
                ))}
              </Box>
            </Box>
          </VisuallyStyledBox>
        </Grid>

        {/* Appointments and Activities */}
        <Grid item xs={12} md={6} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <VisuallyStyledBox>
            <CardHeader 
              title="Consultations à venir" 
              titleTypographyProps={{ variant: 'h6', fontWeight: 'bold', color: 'primary.main' }}
              action={
                <Button 
                  variant="text" 
                  size="small" 
                  endIcon={<Event />}
                  sx={{ 
                    color: theme.palette.primary.main,
                    fontWeight: 'medium',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  Tout voir
                </Button>
              }
            />
            <Divider />
            <List sx={{ p: 0 }}>
              {upcomingAppointments.map((appointment, index) => (
                <React.Fragment key={appointment.id}>
                  <ListItem 
                    alignItems="flex-start" 
                    secondaryAction={
                      <Tooltip title="Détails">
                        <IconButton 
                          edge="end" 
                          size="small"
                          sx={{
                            background: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                            '&:hover': {
                              background: alpha(theme.palette.primary.main, 0.2),
                            }
                          }}
                        >
                          <ScheduleIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    }
                    sx={{ 
                      px: 2, 
                      py: 1.5,
                      '&:hover': { 
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                        transform: 'translateX(5px)',
                      },
                      transition: 'background-color 0.3s, transform 0.3s'
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar 
                        src={appointment.avatar}
                        sx={{ 
                          boxShadow: `0 4px 8px ${alpha(theme.palette.common.black, 0.1)}`,
                          border: `2px solid ${theme.palette.background.paper}`
                        }}
                      >
                        <Person />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle2" fontWeight="bold" color="primary">
                          {appointment.patient}
                        </Typography>
                      }
                      secondary={
                        <React.Fragment>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                            <Event fontSize="small" sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                            <Typography component="span" variant="body2" color="text.primary" sx={{ fontWeight: 'medium', mr: 1 }}>
                              {appointment.time}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {appointment.date}
                            </Typography>
                          </Box>
                          <Chip 
                            label={appointment.reason} 
                            size="small" 
                            sx={{ 
                              mt: 0.5, 
                              fontSize: '0.7rem', 
                              fontWeight: 'medium',
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main
                            }}
                          />
                        </React.Fragment>
                      }
                    />
                  </ListItem>
                  {index < upcomingAppointments.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>
          </VisuallyStyledBox>
        </Grid>
        
        <Grid item xs={12} md={6} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <VisuallyStyledBox>
            <CardHeader 
              title="Activités récentes" 
              titleTypographyProps={{ variant: 'h6', fontWeight: 'bold', color: 'primary.main' }}
              action={
                <Button 
                  variant="text" 
                  size="small" 
                  endIcon={<TrendingUp />}
                  sx={{ 
                    color: theme.palette.primary.main,
                    fontWeight: 'medium',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  Historique
                </Button>
              }
            />
            <Divider />
            <List sx={{ p: 0 }}>
              {recentActivities.map((activity, index) => (
                <React.Fragment key={activity.id}>
                  <ListItem 
                    alignItems="flex-start"
                    sx={{ 
                      px: 2, 
                      py: 1.5,
                      '&:hover': { 
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                        transform: 'translateX(5px)',
                      },
                      transition: 'background-color 0.3s, transform 0.3s'
                    }}
                  >
                    <ListItemAvatar>
                      <GradientAvatar 
                        color={
                          activity.type === 'appointment' ? 'primary' : 
                          activity.type === 'report' ? 'warning' : 
                          'success'
                        }
                      >
                        {activity.type === 'appointment' ? <Event /> : 
                         activity.type === 'report' ? <AssessmentIcon /> : 
                         <ImageIcon />}
                      </GradientAvatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" fontWeight="bold" color="primary">
                            {activity.name}
                          </Typography>
                          <Chip 
                            size="small"
                            label={activity.status}
                            sx={{ 
                              borderRadius: 8,
                              bgcolor: `${statusColors[activity.status as keyof typeof statusColors]}20`, 
                              color: statusColors[activity.status as keyof typeof statusColors],
                              fontWeight: 'bold',
                              fontSize: '0.7rem',
                              boxShadow: `0 2px 8px ${alpha(statusColors[activity.status as keyof typeof statusColors], 0.2)}`
                            }}
                          />
                        </Box>
                      }
                      secondary={
                        <React.Fragment>
                          <Typography 
                            component="span" 
                            variant="body2" 
                            sx={{ 
                              display: 'inline-block',
                              color: 'primary.main',
                              px: 1,
                              py: 0.2,
                              my: 0.5,
                              borderRadius: 1,
                              fontSize: '0.8rem',
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              fontWeight: 'medium',
                            }}
                          >
                            {activity.type === 'appointment' ? 'Consultation' : 
                             activity.type === 'report' ? 'Rapport médical' : 
                             'Analyse AI'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                            <Event fontSize="small" sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.primary" sx={{ fontWeight: 'medium', mr: 1 }}>
                              {activity.time}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {activity.date}
                            </Typography>
                          </Box>
                        </React.Fragment>
                      }
                    />
                  </ListItem>
                  {index < recentActivities.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>
          </VisuallyStyledBox>
        </Grid>
        
        {/* Patient Trend Chart */}
        <Grid item xs={12} className="animate-item" sx={{ opacity: 0, transform: 'translateY(20px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
          <VisuallyStyledBox>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight="bold" color="primary.main">
                Tendance d'acquisition des patients
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button 
                  variant={trendView === 'month' ? 'contained' : 'outlined'}
                  size="small"
                  sx={{ 
                    borderRadius: 8,
                    borderColor: alpha(theme.palette.primary.main, 0.5),
                    color: trendView === 'month' ? 'white' : theme.palette.primary.main,
                    background: trendView === 'month' ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})` : undefined,
                    boxShadow: trendView === 'month' ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}` : undefined,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      bgcolor: trendView === 'month' ? alpha(theme.palette.primary.main, 0.15) : alpha(theme.palette.primary.main, 0.05),
                    }
                  }}
                  onClick={() => setTrendView('month')}
                >
                  Mois
                </Button>
                <Button 
                  variant={trendView === 'week' ? 'contained' : 'outlined'}
                  size="small"
                  sx={{ 
                    borderRadius: 8,
                    background: trendView === 'week' ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})` : undefined,
                    boxShadow: trendView === 'week' ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}` : undefined,
                    color: trendView === 'week' ? 'white' : theme.palette.primary.main,
                    borderColor: alpha(theme.palette.primary.main, 0.5),
                    '&:hover': {
                      background: trendView === 'week' ? `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})` : alpha(theme.palette.primary.main, 0.05),
                      boxShadow: trendView === 'week' ? `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}` : undefined,
                    }
                  }}
                  onClick={() => setTrendView('week')}
                >
                  Semaine
                </Button>
              </Stack>
            </Box>
            <Divider />
            <Box sx={{ p: 2, height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trendView === 'week' ? patientTrends : patientTrendsMonth}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="patientBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={1}/>
                      <stop offset="95%" stopColor={theme.palette.primary.light} stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.2) }}
                  />
                  <YAxis 
                    tick={{ fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.2) }}
                  />
                  <RechartsTooltip
                    contentStyle={{ 
                      backgroundColor: theme.palette.background.paper,
                      borderRadius: 8,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.15)}`,
                      border: 'none'
                    }}
                  />
                  <Bar 
                    dataKey="patients" 
                    fill="url(#patientBarGradient)" 
                    radius={[8, 8, 0, 0]}
                    barSize={40}
                    animationDuration={2000}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </VisuallyStyledBox>
        </Grid>
      </Grid>
    </Box>
  );
};

// Placeholder components for doctor pages
const Patients = () => <PatientsPage />;
const AIAnalysisPage = () => <AIAnalysis />;
const Reports = () => <Navigate to="/doctor/reports" replace />;
const SettingsPage = () => <Settings />;

const DoctorDashboard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Menu items for the doctor dashboard
  const menuItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/doctor',
    },
    {
      text: 'Patients',
      icon: <PeopleIcon />,
      path: '/doctor/patients',
    },
    {
      text: 'AI Analysis',
      icon: <ImageIcon />,
      path: '/doctor/ai-analysis',
    },
    {
      text: 'Reports',
      icon: <AssessmentIcon />,
      path: '/doctor/reports',
    },
    {
      text: 'Settings',
      icon: <SettingsIcon />,
      path: '/doctor/settings',
    },
  ];
  
  // Get the current page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/doctor') return 'Doctor Dashboard';
    
    const menuItem = menuItems.find(item => path === item.path);
    return menuItem ? menuItem.text : 'Doctor Dashboard';
  };

  return (
    <DashboardLayout
      title={getPageTitle()}
      menuItems={[
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/doctor' },
        { text: 'Patients', icon: <PeopleIcon />, path: '/doctor/patients' },
        { text: 'AI Analysis', icon: <ImageIcon />, path: '/doctor/ai-analysis' },
        { text: 'Reports', icon: <AssessmentIcon />, path: '/doctor/reports' },
        { text: 'Settings', icon: <SettingsIcon />, path: '/doctor/settings' },
      ]}
    >
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/ai-analysis" element={<AIAnalysisPage />} />
        <Route path="/reports" element={<Reports />} />
        
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/doctor" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
