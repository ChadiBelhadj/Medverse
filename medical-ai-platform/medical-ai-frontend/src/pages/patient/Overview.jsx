import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Button,
  useTheme,
  alpha,
  LinearProgress,
  Stack,
} from '@mui/material';
import {
  Favorite,
  LocalHospital,
  CalendarToday,
  Assessment,
  Science,
  HealthAndSafety,
  Medication,
  PersonOutline,
  BiotechOutlined,
  TrendingUp,
  AccessTime,
  PsychologyAlt,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Overview = () => {
  const [loading, setLoading] = useState(true);
  const [healthSummary, setHealthSummary] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [healthMetrics, setHealthMetrics] = useState(null);
  const [showProgressChart, setShowProgressChart] = useState(false);
  const theme = useTheme();
  const { user } = useAuth();

  // Données fictives pour le graphique de progression
  const progressData = [
    { week: 'S1', score: 60 },
    { week: 'S2', score: 68 },
    { week: 'S3', score: 72 },
    { week: 'S4', score: 75 },
    { week: 'S5', score: 80 },
    { week: 'S6', score: 85 },
    { week: 'S7', score: 90 },
  ];

  useEffect(() => {
    // Simulate fetching data
    const fetchPatientData = async () => {
      try {
        // In a real application, these would be API calls to fetch data
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        setHealthSummary({
          heartRate: 72,
          bloodPressure: '120/80',
          cholesterol: 'Normal',
          lastCheckup: '2024-05-10',
          bloodSugar: '95 mg/dL',
          weight: '68 kg',
          height: '172 cm',
          bmi: 23,
        });
        
        setRecentReports([
          { id: 1, title: 'Complete Blood Count', date: '2024-06-01', status: 'Normal', doctor: 'Dr. Smith' },
          { id: 2, title: 'Chest X-ray', date: '2024-05-20', status: 'Normal', doctor: 'Dr. Johnson' },
          { id: 3, title: 'Lipid Panel', date: '2024-04-15', status: 'Review Needed', doctor: 'Dr. Lee' },
        ]);
        
        setAppointments([
          { id: 1, date: '2024-06-15', time: '10:00 AM', doctor: 'Dr. Smith', department: 'Cardiology' },
          { id: 2, date: '2024-07-01', time: '2:00 PM', doctor: 'Dr. Lee', department: 'General Medicine' },
        ]);
        
        setHealthMetrics({
          overallScore: 85,
          metrics: [
            { name: 'Physical Health', score: 88, color: theme.palette.primary.main },
            { name: 'Mental Health', score: 82, color: theme.palette.info.main },
            { name: 'Lifestyle', score: 75, color: theme.palette.warning.main },
          ]
        });
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching patient data:', error);
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [theme.palette.info.main, theme.palette.primary.main, theme.palette.warning.main]);

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '60vh' 
      }}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your health overview...
        </Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Health Overview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your personalized health summary and upcoming activities
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        {/* Patient Profile Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            height: '100%',
          }}>
            <Box sx={{ 
              p: 3, 
              textAlign: 'center', 
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.light, 0.1)} 100%)`,
              borderBottom: `1px solid ${theme.palette.divider}`
            }}>
              <Avatar 
                sx={{ 
                  width: 100, 
                  height: 100, 
                  mx: 'auto', 
                  mb: 2,
                  border: `4px solid white`,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }} 
                
              />
              <Typography variant="h5" fontWeight="bold">
                {user?.firstName || 'Sarah'} {user?.lastName || 'Parker'}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <Chip 
                  label="Patient" 
                  color="primary" 
                  size="small" 
                  sx={{ fontWeight: 'medium' }} 
                />
              </Box>
            </Box>
            
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Health Summary
              </Typography>
              
              <List disablePadding>
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Favorite sx={{ color: 'error.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Heart Rate" 
                    secondary={`${healthSummary.heartRate} bpm`}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <LocalHospital sx={{ color: 'primary.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Blood Pressure" 
                    secondary={healthSummary.bloodPressure}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Science sx={{ color: 'info.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Blood Sugar" 
                    secondary={healthSummary.bloodSugar}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Assessment sx={{ color: 'success.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Cholesterol" 
                    secondary={healthSummary.cholesterol}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <Divider sx={{ my: 1.5 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Last Checkup:
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {healthSummary.lastCheckup}
                  </Typography>
                </Box>
              </List>
              
              <Button 
                variant="outlined"
                fullWidth
                sx={{ mt: 3, borderRadius: 2 }}
                onClick={() => window.location.href = '/patient/health'}
              >
                Complete Health Profile
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Health Score Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            height: '100%',
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">
                  Health Score
                </Typography>
                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), width: 40, height: 40 }}>
                  <HealthAndSafety sx={{ color: theme.palette.success.main }} />
                </Avatar>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress
                    variant="determinate"
                    value={healthMetrics.overallScore}
                    size={120}
                    thickness={10}
                    sx={{ color: theme.palette.success.main }}
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h4" fontWeight="bold" color="text.primary">{healthMetrics.overallScore}</Typography>
                  </Box>
                </Box>
              </Box>
              
              <Typography variant="body2" color="text.secondary" align="center" paragraph>
                Your overall health score is calculated based on your health metrics, activity levels, and medical history.
              </Typography>
              
              <Box sx={{ mt: 2 }}>
                {healthMetrics.metrics.map((metric, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{metric.name}</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {metric.score}/100
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={metric.score}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: alpha(metric.color, 0.2),
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          backgroundColor: metric.color,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
              
              <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<TrendingUp />}
                  sx={{ borderRadius: 2 }}
                  onClick={() => setShowProgressChart((prev) => !prev)}
                >
                  Track Progress
                </Button>
                <Button 
                  variant="contained" 
                  fullWidth
                  color="primary"
                  sx={{ borderRadius: 2 }}
                  onClick={() => window.location.href = '/patient/chat'}
                  startIcon={<PsychologyAlt />}
                >
                  Chat with AI
                </Button>
              </Stack>
              {showProgressChart && (
                <Box sx={{ mt: 4, p: 3, bgcolor: 'background.paper', borderRadius: 3, boxShadow: 2 }}>
                  <Typography variant="h6" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
                    Your Health Progress
                  </Typography>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={progressData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="week" tick={{ fill: '#8884d8', fontWeight: 600 }} />
                      <YAxis domain={[50, 100]} tick={{ fill: '#8884d8', fontWeight: 600 }} />
                      <Tooltip contentStyle={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
                      <Legend />
                      <Line type="monotone" dataKey="score" stroke="#1976d2" strokeWidth={3} dot={{ r: 6, fill: '#1976d2' }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Overview; 