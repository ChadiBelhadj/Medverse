import React from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Button,
  Card,
  CardContent,
  CardHeader,
  IconButton,
} from '@mui/material';
import {
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  MoreVert as MoreVertIcon,
  Timer as TimerIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

// Mock data for dashboard
const statisticsData = [
  {
    title: 'Patients',
    value: 48,
    icon: <PeopleIcon sx={{ fontSize: 40, color: '#3f51b5' }} />,
    trend: '+12%',
    description: 'Total patients under your care',
    color: '#3f51b5',
  },
  {
    title: 'Diagnoses',
    value: 167,
    icon: <AssessmentIcon sx={{ fontSize: 40, color: '#00bcd4' }} />,
    trend: '+8%',
    description: 'Total diagnoses made this month',
    color: '#00bcd4',
  },
  {
    title: 'Pending',
    value: 5,
    icon: <TimerIcon sx={{ fontSize: 40, color: '#ff9800' }} />,
    trend: '-2',
    description: 'Cases awaiting your review',
    color: '#ff9800',
  },
  {
    title: 'Success Rate',
    value: '94%',
    icon: <TrendingUpIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
    trend: '+2%',
    description: 'Diagnostic accuracy rate',
    color: '#4caf50',
  },
];

const upcomingAppointments = [
  {
    id: 1,
    patient: 'John Doe',
    time: '10:00 AM',
    date: 'Today',
    type: 'Check-up',
    avatar: '',
  },
  {
    id: 2,
    patient: 'Emily Smith',
    time: '1:30 PM',
    date: 'Today',
    type: 'MRI Review',
    avatar: '',
  },
  {
    id: 3,
    patient: 'Michael Johnson',
    time: '9:15 AM',
    date: 'Tomorrow',
    type: 'Follow-up',
    avatar: '',
  },
  {
    id: 4,
    patient: 'Sophia Wilson',
    time: '11:45 AM',
    date: 'Tomorrow',
    type: 'New Patient',
    avatar: '',
  },
];

const pendingReports = [
  {
    id: 1,
    patient: 'Robert Chen',
    date: 'June 12, 2023',
    type: 'CT Scan',
    status: 'AI Analysis Complete',
  },
  {
    id: 2,
    patient: 'Sarah Adams',
    date: 'June 11, 2023',
    type: 'Brain MRI',
    status: 'Waiting Confirmation',
  },
  {
    id: 3,
    patient: 'David Miller',
    date: 'June 10, 2023',
    type: 'X-Ray',
    status: 'AI Analysis Complete',
  },
];

const Overview: React.FC = () => {
  return (
    <Box>
      {/* Statistics Cards */}
      <Grid container spacing={3} mb={3}>
        {statisticsData.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                borderRadius: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '5px',
                  height: '100%',
                  bgcolor: stat.color,
                },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" component="div" fontWeight="bold" mt={1}>
                    {stat.value}
                  </Typography>
                </Box>
                <Box>{stat.icon}</Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <TrendingUpIcon
                  sx={{
                    fontSize: 16,
                    mr: 0.5,
                    color: stat.trend.startsWith('+') ? 'success.main' : 'error.main',
                  }}
                />
                <Typography
                  variant="body2"
                  color={stat.trend.startsWith('+') ? 'success.main' : 'error.main'}
                >
                  {stat.trend}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {stat.description}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Upcoming Appointments */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardHeader
              title="Upcoming Appointments"
              action={
                <IconButton aria-label="settings">
                  <MoreVertIcon />
                </IconButton>
              }
              sx={{ pb: 0 }}
            />
            <CardContent>
              <List sx={{ width: '100%' }}>
                {upcomingAppointments.map((appointment, index) => (
                  <React.Fragment key={appointment.id}>
                    <ListItem alignItems="flex-start" sx={{ py: 1 }}>
                      <ListItemAvatar>
                        <Avatar alt={appointment.patient} src={appointment.avatar}>
                          {appointment.patient.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" component="span">
                            {appointment.patient}
                          </Typography>
                        }
                        secondary={
                          <React.Fragment>
                            <Typography
                              sx={{ display: 'block' }}
                              component="span"
                              variant="body2"
                              color="text.primary"
                            >
                              {appointment.type}
                            </Typography>
                            <Typography
                              component="span"
                              variant="body2"
                              color="text.secondary"
                            >
                              {appointment.date} {appointment.time}
                            </Typography>
                          </React.Fragment>
                        }
                      />
                      <Button variant="outlined" size="small" sx={{ ml: 2 }}>
                        View
                      </Button>
                    </ListItem>
                    {index < upcomingAppointments.length - 1 && <Divider variant="inset" component="li" />}
                  </React.Fragment>
                ))}
              </List>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button variant="text" sx={{ textTransform: 'none' }}>
                  View All Appointments
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Reports */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardHeader
              title="Pending Reports"
              action={
                <IconButton aria-label="settings">
                  <MoreVertIcon />
                </IconButton>
              }
              sx={{ pb: 0 }}
            />
            <CardContent>
              <List sx={{ width: '100%' }}>
                {pendingReports.map((report, index) => (
                  <React.Fragment key={report.id}>
                    <ListItem alignItems="flex-start" sx={{ py: 1 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: report.status.includes('AI Analysis') ? '#00bcd4' : '#ff9800' }}>
                          {report.status.includes('AI Analysis') ? (
                            <CheckCircleIcon />
                          ) : (
                            <TimerIcon />
                          )}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" component="span">
                            {report.patient} - {report.type}
                          </Typography>
                        }
                        secondary={
                          <React.Fragment>
                            <Typography
                              sx={{ display: 'block' }}
                              component="span"
                              variant="body2"
                              color="text.primary"
                            >
                              {report.status}
                            </Typography>
                            <Typography
                              component="span"
                              variant="body2"
                              color="text.secondary"
                            >
                              {report.date}
                            </Typography>
                          </React.Fragment>
                        }
                      />
                      <Button
                        variant="contained"
                        size="small"
                        sx={{ ml: 2 }}
                        color={report.status.includes('AI Analysis') ? 'primary' : 'secondary'}
                      >
                        Review
                      </Button>
                    </ListItem>
                    {index < pendingReports.length - 1 && <Divider variant="inset" component="li" />}
                  </React.Fragment>
                ))}
              </List>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button variant="text" sx={{ textTransform: 'none' }}>
                  View All Pending Reports
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Overview; 