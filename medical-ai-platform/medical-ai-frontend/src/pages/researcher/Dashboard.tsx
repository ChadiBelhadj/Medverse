import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import Visualizations from './Visualizations';
import Settings from './Settings';
import {
  Dashboard as DashboardIcon,
  Science as ScienceIcon,
  Storage as StorageIcon,
  BarChart as BarChartIcon,
  Assignment as AssignmentIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  ArrowUpward,
  ArrowDownward,
  TrendingUp,
  Person,
  Event,
  Notifications,
  InsertChart,
  CheckCircle as CheckCircleIcon,
  Warning,
  DonutLarge,
  MoreVert,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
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
  DialogTitle,
  DialogContent,
  DialogActions,
  Fade,
  Zoom,
  SelectChangeEvent,
} from '@mui/material';
import DashboardLayout from '../../components/DashboardLayout';
import { styled, keyframes } from '@mui/material/styles';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, BarChart, Bar, AreaChart, Area } from 'recharts';
import { format } from 'date-fns';
import ResearcherLayout from './ResearcherLayout';
import DatasetsComponent from './Datasets';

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

// Mock data for the dashboard
const recentDatasets = [
  { id: 1, name: 'Diabetes Patient Records', date: new Date(2024, 1, 15), size: '2.3 GB' },
  { id: 2, name: 'Heart Disease Prediction Data', date: new Date(2024, 1, 10), size: '1.5 GB' },
  { id: 3, name: 'Medical Imaging Collection', date: new Date(2024, 1, 5), size: '4.7 GB' },
];

const recentProjects = [
  { id: 1, name: 'Diabetes Risk Prediction Model', progress: 75, collaborators: 3 },
  { id: 2, name: 'Heart Disease Analysis', progress: 45, collaborators: 2 },
  { id: 3, name: 'Medical Image Classification', progress: 90, collaborators: 4 },
];

const notifications = [
  { id: 1, message: 'New dataset shared with you: "Patient Monitoring Data"', time: '2 hours ago' },
  { id: 2, message: 'Your analysis "Diabetes Risk Factors" has completed', time: '1 day ago' },
  { id: 3, message: 'Dr. Smith commented on your research', time: '2 days ago' },
];

// Research statistics data
const researchStats = {
  datasets: 24,
  visualizations: 18,
  activeProjects: 7,
  collaborators: 12,
  analysisRun: 156,
  papersPublished: 8
};

// Placeholder for researcher Overview component with beautiful design
const Overview = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [formData, setFormData] = useState({
    datasetName: '',
    description: '',
    category: '',
    purpose: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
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
  
  // Data for research area pie chart
  const researchAreaData = [
    { name: 'Diabetes', value: 35 },
    { name: 'Heart Disease', value: 25 },
    { name: 'Medical Imaging', value: 20 },
    { name: 'Genomics', value: 10 },
    { name: 'Other', value: 10 },
  ];
  
  // Data for monthly analysis chart
  const analysisData = [
    { month: 'Jan', count: 12 },
    { month: 'Feb', count: 15 },
    { month: 'Mar', count: 18 },
    { month: 'Apr', count: 14 },
    { month: 'May', count: 22 },
    { month: 'Jun', count: 26 },
    { month: 'Jul', count: 24 },
    { month: 'Aug', count: 28 },
  ];

  const handleOpenUploadDialog = () => {
    setOpenUploadDialog(true);
  };

  const handleCloseUploadDialog = () => {
    setOpenUploadDialog(false);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }> | SelectChangeEvent<string>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name as string]: value
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Simuler un délai pour l'animation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Préparer le contenu de l'email
      const emailContent = `
        Nouvelle demande de dataset:
        
        Nom du dataset: ${formData.datasetName}
        Description: ${formData.description}
        Catégorie: ${formData.category}
        Objectif: ${formData.purpose}
        
        Cette demande a été envoyée depuis le formulaire de demande de dataset.
      `;

      // Ici, vous devrez implémenter l'envoi d'email réel vers bouhaddachomar@gmail.com
      console.log('Email envoyé à bouhaddachomar@gmail.com:', emailContent);
      
      handleCloseUploadDialog();
      // Réinitialiser le formulaire
      setFormData({
        datasetName: '',
        description: '',
        category: '',
        purpose: '',
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ py: 3 }}>
      {/* Welcome Banner */}
      <WelcomeBanner sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h5" component="h1" color="white" fontWeight="bold">
            Welcome to Your Research Dashboard
          </Typography>
          <Typography variant="body1" color="white" sx={{ opacity: 0.9, mt: 1 }}>
            Track your research projects, datasets, and collaborate with team members.
          </Typography>
        </Box>
        <Box sx={{ ml: 'auto', display: { xs: 'none', md: 'block' } }}>
          <GradientAvatar 
            sx={{ width: 60, height: 60, bgcolor: 'white' }} 
            color="primary"
          >
            <ScienceIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          </GradientAvatar>
        </Box>
      </WelcomeBanner>
      
      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {researchStats.datasets}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Datasets
                  </Typography>
                </Box>
                <GradientAvatar color="primary">
                  <StorageIcon />
                </GradientAvatar>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <ArrowUpward sx={{ color: 'success.main', fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption" fontWeight="bold" color="success.main">
                  +12% 
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                  since last month
                </Typography>
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {researchStats.visualizations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Visualizations
                  </Typography>
                </Box>
                <GradientAvatar color="secondary">
                  <BarChartIcon />
                </GradientAvatar>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <ArrowUpward sx={{ color: 'success.main', fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption" fontWeight="bold" color="success.main">
                  +8% 
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                  since last month
                </Typography>
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {researchStats.activeProjects}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Projects
                  </Typography>
                </Box>
                <GradientAvatar color="success">
                  <AssignmentIcon />
                </GradientAvatar>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <ArrowUpward sx={{ color: 'success.main', fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption" fontWeight="bold" color="success.main">
                  +4% 
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                  since last month
                </Typography>
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {researchStats.collaborators}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Collaborators
                  </Typography>
                </Box>
                <GradientAvatar color="info">
                  <PeopleIcon />
                </GradientAvatar>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                <ArrowUpward sx={{ color: 'success.main', fontSize: 16, mr: 0.5 }} />
                <Typography variant="caption" fontWeight="bold" color="success.main">
                  +5% 
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                  since last month
                </Typography>
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
      </Grid>
      
      {/* Charts and data visualization section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <VisuallyStyledBox>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Monthly Analysis Activities
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Number of analyses run per month
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={analysisData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <defs>
                    {chartGradientDef('colorAnalysis', theme.palette.primary.main)}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.2)} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke={theme.palette.primary.main}
                    fillOpacity={1}
                    fill="url(#colorAnalysis)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </VisuallyStyledBox>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <VisuallyStyledBox sx={{ height: '100%' }}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Research Focus Areas
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Distribution of research projects
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={researchAreaData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {researchAreaData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </VisuallyStyledBox>
        </Grid>
      </Grid>
      
      {/* Recent Datasets and Projects Section */}
      <Grid container spacing={3}>
        {/* Recent Datasets */}
        <Grid item xs={12} md={6}>
          <VisuallyStyledBox>
            <CardHeader
              title="Recent Datasets"
              action={
                <Button 
                  color="primary" 
                  startIcon={<CloudUploadIcon />}
                  onClick={handleOpenUploadDialog}
                >
                  Upload New
                </Button>
              }
            />
            <Divider />
            <List sx={{ p: 0 }}>
              {recentDatasets.map((dataset) => (
                <ListItem key={dataset.id} divider>
                  <ListItemAvatar>
                    <GradientAvatar color="primary">
                      <StorageIcon />
                    </GradientAvatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={dataset.name}
                    secondary={`Added: ${format(dataset.date, 'MMM d, yyyy')} • Size: ${dataset.size}`}
                  />
                  <IconButton size="small">
                    <MoreVert />
                  </IconButton>
                </ListItem>
              ))}
            </List>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <Button 
                color="primary" 
                variant="text"
                onClick={() => navigate('/researcher/datasets')}
              >
                View All Datasets
              </Button>
            </Box>
          </VisuallyStyledBox>
        </Grid>

        {/* Active Projects */}
        <Grid item xs={12} md={6}>
          <VisuallyStyledBox>
            <CardHeader
              title="Active Projects"
              
            />
            <Divider />
            <List sx={{ p: 0 }}>
              {recentProjects.map((project) => (
                <ListItem key={project.id} divider>
                  <ListItemAvatar>
                    <GradientAvatar color="secondary">
                      <ScienceIcon />
                    </GradientAvatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={project.name}
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2" color="text.secondary">
                            {`Progress: ${project.progress}%`}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PeopleIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                              {project.collaborators}
                            </Typography>
                          </Box>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={project.progress}
                          sx={{ 
                            height: 6, 
                            borderRadius: 3,
                            bgcolor: alpha(theme.palette.secondary.main, 0.12),
                            '& .MuiLinearProgress-bar': {
                              bgcolor: project.progress > 75 
                                ? theme.palette.success.main 
                                : project.progress > 40 
                                ? theme.palette.secondary.main 
                                : theme.palette.warning.main
                            }
                          }}
                        />
                      </Box>
                    }
                  />
                  <IconButton size="small">
                    <MoreVert />
                  </IconButton>
                </ListItem>
              ))}
            </List>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <Button 
                color="primary" 
                variant="text"
                onClick={() => navigate('/researcher/visualizations')}
              >
                View All visualisations
              </Button>
            </Box>

          </VisuallyStyledBox>
        </Grid>
      </Grid>

      {/* Upload Dataset Dialog */}
      <Dialog 
        open={openUploadDialog} 
        onClose={handleCloseUploadDialog}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Zoom}
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: `0 20px 40px ${alpha(theme.palette.common.black, 0.2)}`,
            background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.95)} 100%)`,
          }
        }}
      >
        <DialogTitle sx={{ 
          background: `linear-gradient(120deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          py: 3,
          px: 4,
          borderRadius: '16px 16px 0 0'
        }}>
          <Typography variant="h5" fontWeight="bold">
            Demande de Nouveau Dataset
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              label="Nom du Dataset"
              name="datasetName"
              value={formData.datasetName}
              onChange={handleInputChange}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.1)}`,
                  }
                }
              }}
            />
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              multiline
              rows={4}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.1)}`,
                  }
                }
              }}
            />
            <FormControl fullWidth>
              <InputLabel>Catégorie</InputLabel>
              <Select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                label="Catégorie"
                sx={{
                  borderRadius: 2,
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.1)}`,
                  }
                }}
              >
                <MenuItem value="medical">Médical</MenuItem>
                <MenuItem value="research">Recherche</MenuItem>
                <MenuItem value="clinical">Clinique</MenuItem>
                <MenuItem value="other">Autre</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Objectif de la recherche"
              name="purpose"
              value={formData.purpose}
              onChange={handleInputChange}
              multiline
              rows={2}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.1)}`,
                  }
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 2 }}>
          <Button 
            onClick={handleCloseUploadDialog}
            sx={{ 
              mr: 2,
              borderRadius: 2,
              px: 3,
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 16px ${alpha(theme.palette.grey[500], 0.2)}`,
              }
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1,
              background: `linear-gradient(120deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
              }
            }}
          >
            {isSubmitting ? 'Envoi en cours...' : 'Envoyer la demande'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Component for the Visualizations page
const VisualizationsPage = () => <Visualizations />;

// Replace the placeholder with actual component 
const Datasets = () => <DatasetsComponent />;

const SettingsPage = () => <Settings />;

// Main Researcher Dashboard component
const ResearcherDashboard: React.FC = () => {
  const location = useLocation();
  
  // Extract the current path segment after /researcher/
  const currentPath = location.pathname.split('/')[2] || '';
  
  // Get page title based on current path
  const getPageTitle = () => {
    switch (currentPath) {
      case '':
      case undefined:
        return 'Dashboard';
      case 'datasets':
        return 'Datasets';
      case 'visualizations':
        return 'Visualizations';
      case 'settings':
        return 'Settings';
      default:
        return 'Dashboard';
    }
  };
  
  return (
    <ResearcherLayout>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/datasets" element={<Datasets />} />
        <Route path="/visualizations" element={<VisualizationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/researcher" replace />} />
      </Routes>
    </ResearcherLayout>
  );
};

export default ResearcherDashboard;