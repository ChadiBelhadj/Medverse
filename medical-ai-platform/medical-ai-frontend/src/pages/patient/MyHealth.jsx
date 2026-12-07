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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  Height,
  Monitor,
  DirectionsRun,
  Restaurant,
  Opacity,
  Scale,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const MyHealth = () => {
  const [loading, setLoading] = useState(true);
  const [healthSummary, setHealthSummary] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [healthMetrics, setHealthMetrics] = useState(null);
  const [vitalTrends, setVitalTrends] = useState([]);
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // Simulate fetching data
    const fetchHealthData = async () => {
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
          allergies: ['Pollen', 'Penicillin'],
          medications: ['Vitamin D (1000 IU daily)', 'Loratadine (10mg as needed)'],
        });
        
        setRecentReports([
          { id: 1, title: 'Complete Blood Count', date: '2024-06-01', status: 'Normal', doctor: 'Dr. Smith' },
          { id: 2, title: 'Chest X-ray', date: '2024-05-20', status: 'Normal', doctor: 'Dr. Johnson' },
          { id: 3, title: 'Lipid Panel', date: '2024-04-15', status: 'Review Needed', doctor: 'Dr. Lee' },
        ]);
        
        setHealthMetrics({
          overallScore: 85,
          metrics: [
            { name: 'Physical Health', score: 88, color: theme.palette.primary.main },
            { name: 'Mental Health', score: 82, color: theme.palette.info.main },
            { name: 'Lifestyle', score: 75, color: theme.palette.warning.main },
          ]
        });
        
        setVitalTrends([
          { name: 'Blood Pressure', values: [
            { date: '2024-01', value: '118/78' },
            { date: '2024-02', value: '122/80' },
            { date: '2024-03', value: '118/76' },
            { date: '2024-04', value: '120/80' },
            { date: '2024-05', value: '124/82' }
          ]},
          { name: 'Heart Rate', values: [
            { date: '2024-01', value: '68 bpm' },
            { date: '2024-02', value: '70 bpm' },
            { date: '2024-03', value: '72 bpm' },
            { date: '2024-04', value: '71 bpm' },
            { date: '2024-05', value: '72 bpm' }
          ]},
          { name: 'Weight', values: [
            { date: '2024-01', value: '69.5 kg' },
            { date: '2024-02', value: '69.0 kg' },
            { date: '2024-03', value: '68.5 kg' },
            { date: '2024-04', value: '68.2 kg' },
            { date: '2024-05', value: '68.0 kg' }
          ]},
        ]);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching health data:', error);
        setLoading(false);
      }
    };

    fetchHealthData();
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
          Loading your health information...
        </Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          My Health
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your comprehensive health profile and medical information
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        {/* Patient Profile Card */}
        <Grid item xs={12} md={4}>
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
                src={user?.profilePic} 
              />
              <Typography variant="h5" fontWeight="bold">
                {user?.firstName || 'Sarah'} {user?.lastName || 'Parker'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                28 years old • Male • A+ Blood Type
              </Typography>
            </Box>
            
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Personal Information
              </Typography>
              
              <List disablePadding>
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Height sx={{ color: 'primary.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Height & Weight" 
                    secondary={`${healthSummary.height}, ${healthSummary.weight}`}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <ListItem sx={{ py: 1, px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Scale sx={{ color: 'info.main' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="BMI" 
                    secondary={`${healthSummary.bmi} (Normal)`}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    secondaryTypographyProps={{ variant: 'body1', fontWeight: 'medium' }}
                  />
                </ListItem>
                
                <Divider sx={{ my: 1.5 }} />
                
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Allergies
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {healthSummary.allergies.map((allergy, index) => (
                    <Chip
                      key={index}
                      label={allergy}
                      size="small"
                      color="error"
                      variant="outlined"
                    />
                  ))}
                </Box>
                
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Current Medications
                </Typography>
                {healthSummary.medications.map((medication, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                    • {medication}
                  </Typography>
                ))}
              </List>
              
              <Button 
                variant="outlined"
                fullWidth
                sx={{ mt: 3, borderRadius: 2 }}
                onClick={() => window.location.href = '/patient/profile-edit'}
              >
                Update Information
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Health Stats Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            height: '100%',
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">
                  Vital Statistics
                </Typography>
                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: 40, height: 40 }}>
                  <Monitor sx={{ color: theme.palette.primary.main }} />
                </Avatar>
              </Box>
              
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
              </List>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                Recent Vital Trends
              </Typography>
              
              <TableContainer component={Paper} elevation={0} sx={{ mt: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Vital</TableCell>
                      <TableCell align="right">3 Months Ago</TableCell>
                      <TableCell align="right">Latest</TableCell>
                      <TableCell align="right">Trend</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vitalTrends.map((vital) => (
                      <TableRow key={vital.name}>
                        <TableCell component="th" scope="row">
                          {vital.name}
                        </TableCell>
                        <TableCell align="right">{vital.values[2].value}</TableCell>
                        <TableCell align="right">{vital.values[4].value}</TableCell>
                        <TableCell align="right">
                          <TrendingUp fontSize="small" color="success" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <Button 
                variant="outlined"
                fullWidth
                sx={{ mt: 3, borderRadius: 2 }}
                onClick={() => window.location.href = '/patient/vital-history'}
              >
                View Full History
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Health Score Card */}
        <Grid item xs={12} md={4}>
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
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                Health Recommendations
              </Typography>
              
              <List dense disablePadding>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Opacity fontSize="small" sx={{ color: theme.palette.info.main }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Increase hydration (8-10 glasses/day)"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <DirectionsRun fontSize="small" sx={{ color: theme.palette.success.main }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="150 minutes of moderate exercise weekly"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Restaurant fontSize="small" sx={{ color: theme.palette.warning.main }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Increase Vitamin D intake"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              </List>
              
              <Button 
                variant="contained"
                color="success"
                fullWidth
                sx={{ mt: 2, borderRadius: 2 }}
                onClick={() => window.location.href = '/patient/health-plan'}
              >
                View Health Plan
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Recent Reports */}
        <Grid item xs={12}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">
                  Recent Test Reports
                </Typography>
                <Button 
                  variant="outlined" 
                  size="small"
                  endIcon={<Assessment />}
                  onClick={() => window.location.href = '/patient/lab-results'}
                  sx={{ borderRadius: 2 }}
                >
                  All Lab Results
                </Button>
              </Box>
              
              <Grid container spacing={2}>
                {recentReports.map((report) => (
                  <Grid item xs={12} md={4} key={report.id}>
                    <Card 
                      variant="outlined" 
                      sx={{ 
                        borderRadius: 2,
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                        }
                      }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar 
                              sx={{ 
                                bgcolor: alpha(theme.palette.info.main, 0.1), 
                                width: 36, 
                                height: 36, 
                                mr: 1.5 
                              }}
                            >
                              <BiotechOutlined sx={{ color: theme.palette.info.main, fontSize: 20 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {report.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {report.date}
                              </Typography>
                            </Box>
                          </Box>
                          <Chip 
                            label={report.status} 
                            size="small"
                            color={report.status === 'Normal' ? 'success' : 'warning'}
                            sx={{ fontWeight: 'medium' }}
                          />
                        </Box>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Conducted by {report.doctor}
                          </Typography>
                          <Button 
                            size="small" 
                            variant="outlined"
                            sx={{ borderRadius: 2 }}
                            onClick={() => window.location.href = `/patient/report/${report.id}`}
                          >
                            View
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default MyHealth; 