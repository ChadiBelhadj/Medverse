import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Divider,
  Chip,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  IconButton,
  List,
  ListItem,
  CircularProgress,
  useTheme,
  alpha,
  Tab,
  Tabs,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker, TimePicker } from '@mui/x-date-pickers';
import {
  CalendarMonth,
  Schedule,
  PersonOutline,
  Add,
  MedicalServices,
  Close,
  ArrowForward,
  LocationOn,
  AccessTime,
  CheckCircle,
  MoreVert,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    date: new Date(),
    time: new Date(),
    doctorId: '',
    department: '',
    reason: '',
  });
  const theme = useTheme();
  const { user } = useAuth();

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    // Simulate fetching appointments
    const fetchAppointments = async () => {
      try {
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        setAppointments([
          {
            id: 1,
            date: '2024-06-15',
            time: '10:00 AM',
            doctor: 'Dr. Smith',
            department: 'Cardiology',
            status: 'upcoming',
            location: 'Main Hospital, Floor 3, Room 302',
            notes: 'Annual heart checkup',
          },
          {
            id: 2,
            date: '2024-07-01',
            time: '2:00 PM',
            doctor: 'Dr. Lee',
            department: 'General Medicine',
            status: 'upcoming',
            location: 'North Clinic, Floor 1, Room 105',
            notes: 'Follow-up after treatment',
          },
          {
            id: 3,
            date: '2024-05-10',
            time: '9:30 AM',
            doctor: 'Dr. Johnson',
            department: 'Neurology',
            status: 'completed',
            location: 'Medical Center, Floor 5, Room 512',
            notes: 'Headache consultation',
          },
          {
            id: 4,
            date: '2024-04-22',
            time: '11:15 AM',
            doctor: 'Dr. Patel',
            department: 'Dermatology',
            status: 'completed',
            location: 'Dermatology Clinic, Floor 2, Room 205',
            notes: 'Skin examination',
          },
        ]);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching appointments:', error);
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleDateChange = (newDate) => {
    setFormData({
      ...formData,
      date: newDate,
    });
  };

  const handleTimeChange = (newTime) => {
    setFormData({
      ...formData,
      time: newTime,
    });
  };

  const handleSubmit = () => {
    // In a real app, this would be an API call to create a new appointment

    // Add appointment to the list (for demo purposes)
    const newAppointment = {
      id: Math.floor(Math.random() * 1000),
      date: formData.date.toISOString().split('T')[0],
      time: formData.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      doctor: formData.doctorId === '1' ? 'Dr. Smith' : 'Dr. Lee',
      department: formData.department,
      status: 'upcoming',
      location: 'Main Hospital, Floor 3, Room 302',
      notes: formData.reason,
    };

    setAppointments([newAppointment, ...appointments]);
    handleCloseDialog();
    
    // Reset form
    setFormData({
      date: new Date(),
      time: new Date(),
      doctorId: '',
      department: '',
      reason: '',
    });
  };

  const doctors = [
    { id: '1', name: 'Dr. Smith', department: 'Cardiology' },
    { id: '2', name: 'Dr. Lee', department: 'General Medicine' },
    { id: '3', name: 'Dr. Johnson', department: 'Neurology' },
    { id: '4', name: 'Dr. Patel', department: 'Dermatology' },
  ];

  const departments = [
    'Cardiology',
    'General Medicine',
    'Neurology',
    'Dermatology',
    'Ophthalmology',
    'Pediatrics',
    'Orthopedics',
  ];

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
          Loading your appointments...
        </Typography>
      </Box>
    );
  }

  const filteredAppointments = appointments.filter(appointment => {
    return tabValue === 0 ? appointment.status === 'upcoming' : appointment.status === 'completed';
  });

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            My Appointments
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and schedule your medical appointments
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          sx={{ borderRadius: 2, px: 3 }}
          onClick={handleOpenDialog}
        >
          New Appointment
        </Button>
      </Box>

      <Card sx={{ 
        mb: 4,
        borderRadius: 3, 
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
      }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="appointment tabs">
            <Tab label="Upcoming Appointments" />
            <Tab label="Past Appointments" />
          </Tabs>
        </Box>
        
        <CardContent sx={{ p: 3 }}>
          {filteredAppointments.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <CalendarMonth sx={{ fontSize: 60, color: alpha('#000', 0.1), mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No {tabValue === 0 ? 'upcoming' : 'past'} appointments
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {tabValue === 0 
                  ? 'Schedule a new appointment by clicking the "New Appointment" button'
                  : 'Your past appointments will appear here'
                }
              </Typography>
            </Box>
          ) : (
            <List>
              {filteredAppointments.map((appointment) => (
                <Card 
                  key={appointment.id}
                  variant="outlined" 
                  sx={{ 
                    mb: 2, 
                    borderRadius: 2,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <Avatar 
                            sx={{ 
                              bgcolor: tabValue === 0 
                                ? alpha(theme.palette.primary.main, 0.1) 
                                : alpha(theme.palette.grey[500], 0.1),
                              width: 48, 
                              height: 48, 
                              mr: 2 
                            }}
                          >
                            <PersonOutline sx={{ 
                              color: tabValue === 0 
                                ? theme.palette.primary.main 
                                : theme.palette.grey[600] 
                            }} />
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {appointment.doctor}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {appointment.department}
                            </Typography>
                            <Chip 
                              size="small" 
                              label={
                                appointment.status === 'upcoming' ? 'Upcoming' : 'Completed'
                              }
                              color={appointment.status === 'upcoming' ? 'primary' : 'default'} 
                              sx={{ fontWeight: 'medium' }} 
                            />
                          </Box>
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} md={5}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CalendarMonth sx={{ color: 'text.secondary', fontSize: 18, mr: 1 }} />
                            <Typography variant="body2" color="text.secondary">
                              Date: <span style={{ fontWeight: 500 }}>{appointment.date}</span>
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Schedule sx={{ color: 'text.secondary', fontSize: 18, mr: 1 }} />
                            <Typography variant="body2" color="text.secondary">
                              Time: <span style={{ fontWeight: 500 }}>{appointment.time}</span>
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LocationOn sx={{ color: 'text.secondary', fontSize: 18, mr: 1 }} />
                            <Typography variant="body2" color="text.secondary">
                              <span style={{ fontWeight: 500 }}>{appointment.location}</span>
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} md={3} sx={{ display: 'flex', alignItems: 'center', justifyContent: { md: 'flex-end' } }}>
                        {tabValue === 0 ? (
                          <Button 
                            variant="outlined" 
                            startIcon={<MedicalServices />}
                            sx={{ borderRadius: 2 }}
                          >
                            Details
                          </Button>
                        ) : (
                          <Button 
                            variant="outlined" 
                            startIcon={<Schedule />}
                            sx={{ borderRadius: 2 }}
                          >
                            Reschedule
                          </Button>
                        )}
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* New Appointment Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">Schedule New Appointment</Typography>
            <IconButton edge="end" color="inherit" onClick={handleCloseDialog} aria-label="close">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="subtitle2" gutterBottom>
            Patient Information
          </Typography>
          <Box sx={{ 
            p: 2,
            mb: 3, 
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center'
          }}>
            <Avatar 
              src={user?.profilePic || "https://randomuser.me/api/portraits/women/79.jpg"}
              sx={{ width: 40, height: 40, mr: 2 }}
            />
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {user?.firstName || 'Sarah'} {user?.lastName || 'Parker'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Patient ID: {user?.id || '123456'}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date"
                  value={formData.date}
                  onChange={handleDateChange}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  label="Time"
                  value={formData.time}
                  onChange={handleTimeChange}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel id="doctor-select-label">Doctor</InputLabel>
                <Select
                  labelId="doctor-select-label"
                  id="doctor-select"
                  name="doctorId"
                  value={formData.doctorId}
                  label="Doctor"
                  onChange={handleInputChange}
                >
                  {doctors.map((doctor) => (
                    <MenuItem key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.department}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel id="department-select-label">Department</InputLabel>
                <Select
                  labelId="department-select-label"
                  id="department-select"
                  name="department"
                  value={formData.department}
                  label="Department"
                  onChange={handleInputChange}
                >
                  {departments.map((department) => (
                    <MenuItem key={department} value={department}>
                      {department}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Reason for Visit"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Briefly describe your symptoms or reason for the appointment"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDialog}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit}
            disabled={!formData.date || !formData.time || !formData.doctorId || !formData.department}
          >
            Schedule Appointment
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Appointments; 