import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useTheme } from '@mui/material/styles';
import { useThemeContext } from '../App';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Paper,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Icon,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  CardMedia,
  ListItemButton,
  Fab,
  Menu,
  MenuItem,
  Switch,
  FormControlLabel,
  AppBar,
  Toolbar,
  TextField,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SpeedIcon from '@mui/icons-material/Speed';
import SecurityIcon from '@mui/icons-material/Security';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonIcon from '@mui/icons-material/Person';
import ScienceIcon from '@mui/icons-material/Science';
import CodeIcon from '@mui/icons-material/Code';
import StorageIcon from '@mui/icons-material/Storage';
import DataObjectIcon from '@mui/icons-material/DataObject';
import ShieldIcon from '@mui/icons-material/Shield';
import DeveloperModeIcon from '@mui/icons-material/DeveloperMode';
import GroupsIcon from '@mui/icons-material/Groups';
import SchoolIcon from '@mui/icons-material/School';
import LockIcon from '@mui/icons-material/Lock';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PsychologyIcon from '@mui/icons-material/Psychology';
import HandshakeIcon from '@mui/icons-material/Handshake';
import Mouse from '@mui/icons-material/Mouse';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import TranslateIcon from '@mui/icons-material/Translate';
import Cloud from '@mui/icons-material/Cloud';
import Language from '@mui/icons-material/Language';
import SendIcon from '@mui/icons-material/Send';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import LanguageIcon from '@mui/icons-material/Language';
import LiveHelpIcon from '@mui/icons-material/LiveHelp';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import StarIcon from '@mui/icons-material/Star';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
// Import the image
import OmarProfileImg from '../assets/images/Omar profile.jpg';
import ChadiProfileImg from '../assets/images/Chadi profile.jpg';

// Import the SignupDialog component
import SignupDialog from '../components/SignupDialog';

const LandingPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'backend' | 'frontend' | 'ai' | 'blockchain'>('backend');
  const [selectedTech, setSelectedTech] = useState<TechItem | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [language, setLanguage] = useState<'en' | 'fr'>('en');
  const { isDarkMode, toggleTheme } = useThemeContext();
  
  // New state for signup dialog
  const [openSignupDialog, setOpenSignupDialog] = useState(false);

  const handleTechClick = (tech: TechItem) => {
    setSelectedTech(tech);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  useEffect(() => {
    // Initialize any scripts if needed
    const sketchfabEmbedScript = document.createElement('script');
    sketchfabEmbedScript.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
    sketchfabEmbedScript.async = true;
    document.body.appendChild(sketchfabEmbedScript);
    
    return () => {
      document.body.removeChild(sketchfabEmbedScript);
    };
  }, []);

  const FadeInWhenVisible = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
    const [ref, inView] = useInView({
      triggerOnce: true,
      threshold: 0.1,
    });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.7, delay }}
      >
        {children}
      </motion.div>
    );
  };

  const handleRoleSelect = (role: string) => {
    localStorage.setItem('userRole', role);
    navigate('/login');
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'fr' : 'en');
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const roles = [
    {
      title: 'Doctor',
      description: 'Upload and analyze medical images, review AI-assisted diagnoses, and manage patient records.',
      icon: <MedicalServicesIcon sx={{ fontSize: 60 }} />,
      color: '#3f51b5',
      backgroundColor: '#e8eaf6',
    },
    {
      title: 'Patient',
      description: 'Access preliminary AI results, view confirmed diagnoses, and schedule appointments with doctors.',
      icon: <PersonIcon sx={{ fontSize: 60 }} />,
      color: '#e91e63',
      backgroundColor: '#fce4ec',
    },
    {
      title: 'Researcher',
      description: 'Access anonymized data, view statistics and analytics, and export datasets for research.',
      icon: <ScienceIcon sx={{ fontSize: 60 }} />,
      color: '#9c27b0',
      backgroundColor: '#f3e5f5',
    },
  ];

  const features = [
    {
      title: 'AI-Powered Analysis',
      description: 'Utilizes deep learning algorithms to analyze medical images with high accuracy',
      icon: <AnalyticsIcon sx={{ fontSize: 50 }} />,
      color: '#3f51b5',
    },
    {
      title: 'Real-time Results',
      description: 'Immediate preliminary results that help accelerate the diagnostic process',
      icon: <SpeedIcon sx={{ fontSize: 50 }} />,
      color: '#e91e63',
    },
    {
      title: 'Secure & Private',
      description: 'End-to-end encryption and compliance with healthcare data protection standards',
      icon: <SecurityIcon sx={{ fontSize: 50 }} />,
      color: '#9c27b0',
    },
  ];

  interface TechItem {
    name: string;
    icon: React.ReactNode;
    description: string;
  }

  interface TechCategories {
    backend: TechItem[];
    frontend: TechItem[];
    ai: TechItem[];
    blockchain: TechItem[];
  }

  const technologies: TechCategories = {
    backend: [
      { name: 'FastAPI', icon: <CodeIcon />, description: 'High-performance Python web framework' },
      { name: 'MongoDB', icon: <StorageIcon />, description: 'NoSQL document database' },
    ],
    frontend: [
      { name: 'React.js', icon: <CodeIcon />, description: 'UI component library' },
      { name: 'Material-UI', icon: <Mouse />, description: 'React UI framework' },
      { name: 'TypeScript', icon: <CodeIcon />, description: 'Typed JavaScript superset' },
      { name: 'Framer Motion', icon: <Mouse />, description: 'Animation library' },
    ],
    ai: [
      { name: 'TensorFlow', icon: <AnalyticsIcon />, description: 'Deep learning framework' },
      { name: 'PyTorch', icon: <DataObjectIcon />, description: 'Machine learning library' },
      { name: 'Scikit-learn', icon: <AnalyticsIcon />, description: 'Machine learning toolkit' },
      { name: 'NVIDIA CUDA', icon: <AnalyticsIcon />, description: 'GPU acceleration' },
    ],
    blockchain: [
      { name: 'Ethereum Sepolia', icon: <ShieldIcon />, description: 'Test blockchain network' },
      { name: 'Web3.js', icon: <DeveloperModeIcon />, description: 'Ethereum JavaScript API' },
      { name: 'Solidity', icon: <CodeIcon />, description: 'Smart contract language' },
      { name: 'MetaMask', icon: <ShieldIcon />, description: 'Blockchain wallet' },
    ],
  };

  const founders = [
    {
      name: 'Omar Bouhaddach',
      initials: 'OB',
      title: 'Co-Founder',
      description: 'Second year student in Artificial Intelligence and Emerging Technologies. Passionate about AI innovation in healthcare with expertise in developing intelligent diagnostic solutions.',
      color: '#5e72e4',
    },
    {
      name: 'Chadi ',
      initials: 'CB',
      title: 'Co-Founder',
      description: 'Second year student in Artificial Intelligence and Emerging Technologies. Focused on blockchain implementation and security for medical data management systems.',
      color: '#e91e63',
    },
  ];

  const faqs = [
    {
      question: 'How is my data protected?',
      answer: 'Your data is protected with AES-256 encryption both at rest and in transit. We implement blockchain-based audit trails and comply with GDPR and healthcare data protection regulations.',
    },
    {
      question: 'What user roles are available?',
      answer: 'Our platform supports three primary roles: Doctors (who can upload and analyze medical images), Patients (who can view their diagnoses and schedule appointments), and Researchers (who have access to anonymized data for research purposes).',
    },
    {
      question: 'How accurate is the AI analysis?',
      answer: 'Our AI models achieve over 95% accuracy in most diagnostic categories, continuously improving through machine learning. All AI results are verified by healthcare professionals before final diagnosis.',
    },
    {
      question: 'Can I access the platform from any device?',
      answer: 'Yes, our platform is fully responsive and accessible from any device with a modern web browser, including desktops, tablets, and smartphones.',
    },
    {
      question: 'How does the blockchain integration work?',
      answer: 'We use Ethereum Sepolia for creating immutable audit trails of all data access and modifications. This ensures transparent data governance and maintains a verifiable history of all interactions with sensitive medical information.',
    },
  ];

  return (
    <>
      <Box sx={{ 
        bgcolor: isDarkMode ? '#121212' : '#f5f5f5', 
        color: isDarkMode ? 'white' : '#333', 
        overflow: 'hidden',
        backgroundImage: isDarkMode 
          ? 'radial-gradient(circle at 10% 20%, rgba(90, 92, 106, 0.1) 0%, rgba(32, 45, 58, 0.01) 81.3%)'
          : 'radial-gradient(circle at 10% 20%, rgba(230, 230, 250, 0.1) 0%, rgba(200, 220, 245, 0.05) 81.3%)',
        backgroundAttachment: 'fixed',
        position: 'relative'
      }}>
        {/* Header/Navigation */}
        <AppBar 
          position="fixed" 
          elevation={0}
          sx={{ 
            bgcolor: isDarkMode ? 'rgba(18, 18, 18, 0.8)' : 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(8px)',
            color: isDarkMode ? 'white' : '#333',
            borderBottom: '1px solid',
            borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
            zIndex: 1100
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="h6" component="div" sx={{ fontWeight: 700, letterSpacing: '0.5px' }}>
                MedVerse
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title={language === 'en' ? 'Switch to French' : 'Passer à l\'anglais'}>
                <Button 
                  onClick={toggleLanguage}
                  variant="outlined"
                  color="inherit"
                  startIcon={<TranslateIcon />}
                  sx={{
                    borderRadius: 2,
                    px: 2,
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
                    '&:hover': {
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)',
                      bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                    }
                  }}
                >
                  {language === 'en' ? 'EN' : 'FR'}
                </Button>
              </Tooltip>
              
              <Tooltip title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                <IconButton 
                  onClick={toggleTheme} 
                  color="inherit"
                  sx={{
                    border: '1px solid',
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)',
                      bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                    }
                  }}
                >
                  {isDarkMode ? <Brightness7Icon /> : <Brightness4Icon />}
                </IconButton>
              </Tooltip>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Spacer for fixed AppBar */}
        <Toolbar />
        
        {/* Hero Section */}
        <Box 
          sx={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            pt: 4, 
            pb: 8, 
            position: 'relative',
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(33, 37, 41, 0.95) 0%, rgba(18, 18, 18, 0.97) 100%)'
              : 'linear-gradient(135deg, rgba(250, 250, 250, 0.95) 0%, rgba(240, 240, 245, 0.97) 100%)',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'url("https://www.transparenttextures.com/patterns/carbon-fibre.png")',
              opacity: isDarkMode ? 0.1 : 0.05,
              zIndex: 0
            }
          }}
        >
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  <Typography
                    variant="h1"
                    component="h1"
                    sx={{ 
                      fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
                      fontWeight: 900,
                      mb: 2,
                      color: isDarkMode ? 'white' : '#333',
                      textShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.1)',
                      background: isDarkMode 
                        ? 'linear-gradient(90deg, #FFFFFF 0%, #E0E0E0 100%)'
                        : 'linear-gradient(90deg, #333333 0%, #555555 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      letterSpacing: '-0.03em'
                    }}
                  >
                    AI-Powered Medical Diagnostics Platform
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{ 
                      mb: 4,
                      color: isDarkMode ? 'white' : '#555',
                      fontWeight: 300,
                      letterSpacing: '0.02em',
                      lineHeight: 1.5
                    }}
                  >
                    Enhancing diagnostic accuracy with deep learning and advanced image analysis
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => setOpenSignupDialog(true)}
                      sx={{ 
                        py: 1.5, 
                        px: 4, 
                        borderRadius: 2,
                        bgcolor: '#e91e63',
                        '&:hover': {
                          bgcolor: '#d81b60',
                        },
                        fontSize: '1.1rem',
                        boxShadow: theme.shadows[4],
                      }}
                    >
                      Get Started
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={() => navigate('/login')}
                      sx={{ 
                        py: 1.5, 
                        px: 4, 
                        borderRadius: 2,
                        borderColor: 'rgba(255, 255, 255, 0.3)',
                        color: 'white',
                        '&:hover': {
                          borderColor: 'white',
                        },
                        fontSize: '1.1rem',
                      }}
                    >
                      Sign In
                    </Button>
                  </Box>
                </motion.div>
              </Grid>
              <Grid item xs={12} md={6}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                  style={{ overflow: 'hidden', borderRadius: '12px', position: 'relative' }}
                >
                  <Box sx={{ position: 'relative', width: '100%', height: '400px' }}>
                    <div 
                      className="sketchfab-embed-wrapper" 
                      style={{ width: '100%', height: '100%', borderRadius: '12px', overflow: 'hidden' }}
                    >
                      <iframe 
                        title="Realistic Human Heart" 
                        frameBorder="0" 
                        allowFullScreen={true}
                        allow="autoplay; fullscreen; xr-spatial-tracking" 
                        src="https://sketchfab.com/models/3f8072336ce94d18b3d0d055a1ece089/embed?autostart=1&preload=1"
                        style={{ width: '100%', height: '100%' }}
                      ></iframe>
                      <p style={{ 
                        fontSize: '13px', 
                        fontWeight: 'normal', 
                        margin: '5px', 
                        color: '#4A4A4A',
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: '8px',
                        backgroundColor: 'rgba(255,255,255,0.8)',
                        borderRadius: '0 0 12px 12px'
                      }}> 
                        <a 
                          href="https://sketchfab.com/3d-models/realistic-human-heart-3f8072336ce94d18b3d0d055a1ece089?utm_medium=embed&utm_campaign=share-popup&utm_content=3f8072336ce94d18b3d0d055a1ece089" 
                          target="_blank" 
                          rel="nofollow noopener noreferrer" 
                          style={{ fontWeight: 'bold', color: '#1CAAD9' }}
                        > 
                          Realistic Human Heart 
                        </a> by <a 
                          href="https://sketchfab.com/neshallads?utm_medium=embed&utm_campaign=share-popup&utm_content=3f8072336ce94d18b3d0d055a1ece089" 
                          target="_blank" 
                          rel="nofollow noopener noreferrer" 
                          style={{ fontWeight: 'bold', color: '#1CAAD9' }}
                        > 
                          neshallads 
                        </a> on <a 
                          href="https://sketchfab.com?utm_medium=embed&utm_campaign=share-popup&utm_content=3f8072336ce94d18b3d0d055a1ece089" 
                          target="_blank" 
                          rel="nofollow noopener noreferrer" 
                          style={{ fontWeight: 'bold', color: '#1CAAD9' }}
                        >
                          Sketchfab
                        </a>
                      </p>
                    </div>
                  </Box>
                </motion.div>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Role Selection Section */}
        <Box sx={{ 
          py: 10, 
          position: 'relative',
          bgcolor: '#1a1a1a',
          backgroundImage: 'linear-gradient(180deg, rgba(30, 30, 30, 0.6) 0%, rgba(26, 26, 26, 0.95) 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")',
            opacity: 0.05,
            zIndex: 0
          }
        }}>
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <FadeInWhenVisible>
              <Typography
                variant="h2"
                component="h2"
                align="center"
                sx={{ 
                  mb: 2, 
                  fontWeight: 800,
                  color: 'white', 
                  textShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  position: 'relative'
                }}
              >
              
                Select Your Role
              </Typography>
              <Typography
                variant="body1"
                align="center"
                sx={{ 
                  mb: 8, 
                  color: 'white',
                  maxWidth: '700px',
                  mx: 'auto',
                  opacity: 0.9,
                  lineHeight: 1.6
                }}
              >
                Choose the role that best suits your needs and get access to specialized features designed for your specific requirements.
              </Typography>
            </FadeInWhenVisible>
            
            <Grid container spacing={4}>
              {roles.map((role, index) => (
                <Grid item xs={12} md={4} key={role.title}>
                  <FadeInWhenVisible delay={index * 0.2}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 3,
                        overflow: 'hidden',
                        bgcolor: '#2c2c2c',
                        border: '1px solid rgba(255,255,255,0.1)',
                        transition: 'transform 0.3s, box-shadow 0.3s',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: '0 12px 20px rgba(0,0,0,0.2)',
                        },
                      }}
                    >
                      <Box sx={{ p: 3, textAlign: 'center', bgcolor: '#222222' }}>
                        <Avatar 
                          sx={{ 
                            mx: 'auto', 
                            bgcolor: role.color, 
                            width: 70, 
                            height: 70,
                            mb: 2
                          }}
                        >
                          {role.icon}
                        </Avatar>
                        <Typography gutterBottom variant="h4" component="h3" sx={{ fontWeight: 500, color: 'white' }}>
                          {role.title}
                        </Typography>
                      </Box>
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Typography color="white" sx={{ mb: 3 }}>
                          {role.description}
                        </Typography>
                        <Button
                          variant="contained"
                          fullWidth
                          onClick={() => handleRoleSelect(role.title.toLowerCase())}
                          sx={{ 
                            py: 1.5, 
                            bgcolor: role.color,
                            '&:hover': {
                              bgcolor: role.color,
                              filter: 'brightness(90%)',
                            }
                          }}
                        >
                          Continue as {role.title}
                        </Button>
                      </CardContent>
                    </Card>
                  </FadeInWhenVisible>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* Key Features Section */}
        <Box sx={{ 
          py: 10, 
          position: 'relative',
          backgroundImage: 'linear-gradient(135deg, rgba(21, 22, 24, 0.95) 0%, rgba(15, 16, 22, 0.98) 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://www.transparenttextures.com/patterns/diamonds.png")',
            opacity: 0.05,
            zIndex: 0
          }
        }}>
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <FadeInWhenVisible>
              <Typography
                variant="h2"
                component="h2"
                align="center"
                sx={{ 
                  mb: 2, 
                  fontWeight: 800,
                  color: 'white',
                  textShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  letterSpacing: '-0.01em'
                }}
              >
                Key Features
              </Typography>
              <Typography
                variant="body1"
                align="center"
                sx={{ 
                  mb: 10, 
                  color: 'white', 
                  maxWidth: '800px', 
                  mx: 'auto',
                  lineHeight: 1.6
                }}
              >
                Our platform combines cutting-edge AI technology with intuitive design to deliver an exceptional medical diagnostic experience.
              </Typography>
            </FadeInWhenVisible>
            
            <Box sx={{ position: 'relative', mb: 8 }}>
              <Box 
                sx={{ 
                  position: 'absolute', 
                  top: '50%', 
                  left: 0, 
                  right: 0, 
                  height: '1px', 
                  bgcolor: 'rgba(255,255,255,0.05)',
                  zIndex: 0
                }}
              />
              
              <Grid container spacing={6}>
                {features.map((feature, index) => (
                  <Grid item xs={12} md={4} key={feature.title}>
                    <FadeInWhenVisible delay={index * 0.2}>
                      <Paper
                        elevation={0}
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          borderRadius: 3,
                          bgcolor: 'rgba(0,0,0,0.3)',
                          backdropFilter: 'blur(10px)',
                          position: 'relative',
                          overflow: 'hidden',
                          p: 0,
                          border: '1px solid rgba(255,255,255,0.05)',
                          transition: 'transform 0.3s, box-shadow 0.3s',
                          '&:hover': {
                            transform: 'translateY(-10px)',
                            boxShadow: '0 12px 20px rgba(0,0,0,0.2)',
                            '& .feature-icon-container': {
                              transform: 'scale(1.05)',
                            }
                          },
                        }}
                      >
                        <Box 
                          className="feature-icon-container"
                          sx={{ 
                            width: '100%',
                            pt: 6,
                            pb: 4,
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            position: 'relative',
                            background: `linear-gradient(135deg, ${feature.color}40 0%, transparent 100%)`,
                            mb: 0,
                            transition: 'transform 0.3s',
                          }}
                        >
                          <Box 
                            sx={{ 
                              width: 80,
                              height: 80,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: 'rgba(0,0,0,0.2)',
                              border: `2px solid ${feature.color}`,
                              boxShadow: `0 0 20px ${feature.color}80`,
                            }}
                          >
                            <Icon sx={{ color: feature.color, fontSize: 36 }}>
                              {feature.icon}
                            </Icon>
                          </Box>
                        </Box>
                        
                        <Box sx={{ p: 4, pt: 2, flexGrow: 1 }}>
                          <Typography 
                            variant="h5" 
                            component="h3" 
                            gutterBottom 
                            sx={{ 
                              fontWeight: 'bold',
                              color: feature.color,
                              mb: 2
                            }}
                          >
                            {feature.title}
                          </Typography>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              fontSize: '1rem',
                              lineHeight: 1.6,
                              color: 'white'
                            }}
                          >
                            {feature.description}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ 
                          width: '100%', 
                          height: '6px', 
                          background: `linear-gradient(90deg, transparent 0%, ${feature.color} 50%, transparent 100%)`,
                          opacity: 0.7
                        }} />
                      </Paper>
                    </FadeInWhenVisible>
                  </Grid>
                ))}
              </Grid>
            </Box>
            
            <FadeInWhenVisible delay={0.4}>
              <Box sx={{ textAlign: 'center', mt: 4 }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/features')}
                  sx={{ 
                    borderColor: 'rgba(255,255,255,0.3)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                >
                  Explore All Features
                </Button>
              </Box>
            </FadeInWhenVisible>
          </Container>
        </Box>

        {/* Vision & Mission Section */}
        <Box sx={{ 
          py: 10, 
          bgcolor: '#1a1a1a',
          position: 'relative',
          backgroundImage: 'linear-gradient(45deg, rgba(26, 26, 26, 0.97) 0%, rgba(30, 32, 40, 0.95) 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://www.transparenttextures.com/patterns/cartographer.png")',
            opacity: 0.04,
            zIndex: 0
          }
        }}>
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <FadeInWhenVisible>
              <Typography
                variant="h2"
                component="h2"
                align="center"
                sx={{ 
                  mb: 8, 
                  fontWeight: 800,
                  color: 'white',
                  textShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  letterSpacing: '-0.01em'
                }}
              >
                Our Vision & Mission
              </Typography>
            </FadeInWhenVisible>
            
            <Grid container spacing={6}>
              <Grid item xs={12} md={6}>
                <FadeInWhenVisible>
                  <Typography
                    variant="h3"
                    component="h3"
                    sx={{ mb: 3, color: '#5e72e4', fontWeight: 'bold', textShadow: '0 2px 8px rgba(94, 114, 228, 0.3)' }}
                  >
                    Transforming Healthcare Through Innovation
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ mb: 3, color: 'white', lineHeight: 1.8 }}>
                    We envision a future where AI and blockchain technology revolutionize healthcare delivery, making it more accurate, accessible, and secure for everyone.
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ color: 'white', lineHeight: 1.8 }}>
                    Our mission is to create a unified platform that empowers healthcare professionals, patients, and researchers to collaborate effectively while maintaining the highest standards of data security and privacy.
                  </Typography>
                </FadeInWhenVisible>
              </Grid>
              <Grid item xs={12} md={6}>
                <Grid container spacing={2}>
                  {[
                    { title: 'Collaborative Care', description: 'Connecting doctors, patients, and researchers on a single platform', icon: <GroupsIcon /> },
                    { title: 'Data Security', description: 'End-to-end encryption and blockchain-based audit trails', icon: <ShieldIcon /> },
                    { title: 'AI Innovation', description: 'Cutting-edge deep learning algorithms for medical image analysis', icon: <AnalyticsIcon /> },
                    { title: 'Research Support', description: 'Tools and datasets to accelerate medical research', icon: <SchoolIcon /> },
                  ].map((item, index) => (
                    <Grid item xs={12} key={item.title}>
                      <FadeInWhenVisible delay={index * 0.1}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            borderRadius: 2,
                            bgcolor: '#2a2a2a',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                          }}
                        >
                          <Avatar sx={{ bgcolor: index % 2 === 0 ? '#5e72e4' : '#e91e63' }}>
                            {item.icon}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: index % 2 === 0 ? '#5e72e4' : '#e91e63' }}>
                              {item.title}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'white', opacity: 0.8 }}>
                              {item.description}
                            </Typography>
                          </Box>
                        </Paper>
                      </FadeInWhenVisible>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </Container>
        </Box>
        
        {/* Technology Stack Section - Enhanced Interactive Design */}
        <Box sx={{ 
          py: 12, 
          position: 'relative',
          background: 'linear-gradient(135deg, #0f0f12 0%, #1a1a20 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://www.transparenttextures.com/patterns/carbon-fibre.png")',
            opacity: 0.05,
            zIndex: 0
          },
          overflow: 'hidden'
        }}>
          {/* Animated background elements */}
          <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.5 }}>
            <motion.div
              animate={{
                y: [0, -10, 0],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ 
                duration: 8, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
              style={{
                position: 'absolute',
                top: '10%',
                right: '5%',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(26, 115, 232, 0.3) 0%, rgba(26, 115, 232, 0) 70%)',
                borderRadius: '50%',
                filter: 'blur(40px)',
                zIndex: 0
              }}
            />
            <motion.div
              animate={{
                y: [0, 10, 0],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ 
                duration: 10, 
                repeat: Infinity,
                ease: "easeInOut", 
                delay: 1
              }}
              style={{
                position: 'absolute',
                bottom: '15%',
                left: '10%',
                width: '250px',
                height: '250px',
                background: 'radial-gradient(circle, rgba(233, 30, 99, 0.3) 0%, rgba(233, 30, 99, 0) 70%)',
                borderRadius: '50%',
                filter: 'blur(40px)',
                zIndex: 0
              }}
            />
            <motion.div
              animate={{
                y: [0, -15, 0],
                opacity: [0.1, 0.15, 0.1]
              }}
              transition={{ 
                duration: 12, 
                repeat: Infinity,
                ease: "easeInOut", 
                delay: 2
              }}
              style={{
                position: 'absolute',
                top: '30%',
                left: '20%',
                width: '200px',
                height: '200px',
                background: 'radial-gradient(circle, rgba(156, 39, 176, 0.3) 0%, rgba(156, 39, 176, 0) 70%)',
                borderRadius: '50%',
                filter: 'blur(40px)',
                zIndex: 0
              }}
            />
            <motion.div
              animate={{
                y: [0, 8, 0],
                opacity: [0.1, 0.15, 0.1]
              }}
              transition={{ 
                duration: 9, 
                repeat: Infinity,
                ease: "easeInOut", 
                delay: 3
              }}
              style={{
                position: 'absolute',
                bottom: '25%',
                right: '15%',
                width: '180px',
                height: '180px',
                background: 'radial-gradient(circle, rgba(76, 175, 80, 0.3) 0%, rgba(76, 175, 80, 0) 70%)',
                borderRadius: '50%',
                filter: 'blur(40px)',
                zIndex: 0
              }}
            />
            
            {/* Tech-inspired background patterns */}
            <svg width="100%" height="100%" style={{position: 'absolute', top: 0, left: 0, opacity: 0.03, zIndex: 1}}>
              <pattern id="pattern-circles" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse">
                <circle id="pattern-circle" cx="10" cy="10" r="1.6257413380501518" fill="#fff"></circle>
              </pattern>
              <rect id="rect" x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)"></rect>
            </svg>
          </Box>

          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <FadeInWhenVisible>
              <Typography
                variant="h2"
                component="h2"
                align="center"
                sx={{ 
                  mb: 2, 
                  fontWeight: 800,
                  fontSize: { xs: '2.5rem', sm: '3rem', md: '3.5rem' },
                  background: 'linear-gradient(90deg, #1a73e8, #e91e63)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textShadow: '0 10px 30px rgba(0,0,0,0.5)',
                  letterSpacing: '-0.5px'
                }}
              >
                Cutting-Edge Technology Stack
              </Typography>
              <Typography
                variant="body1"
                align="center"
                sx={{ 
                  mb: 8, 
                  color: 'rgba(255,255,255,0.7)', 
                  maxWidth: '800px', 
                  mx: 'auto', 
                  lineHeight: 1.8,
                  fontSize: '1.1rem'
                }}
              >
                Our platform integrates state-of-the-art technologies to deliver a secure, scalable, and intelligent 
                medical ecosystem powered by advanced AI, blockchain security, and cloud infrastructure.
              </Typography>
            </FadeInWhenVisible>
            
            {/* Technology Tabs */}
            <Box sx={{ mb: 6 }}>
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Paper 
                  elevation={0}
                  sx={{ 
                    display: 'flex',
                    justifyContent: 'center',
                    p: 1,
                    mx: 'auto',
                    maxWidth: 'fit-content',
                    bgcolor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    overflow: 'hidden',
                    position: 'relative'
                  }}
                >
                  <Box sx={{ 
                    position: 'absolute', 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    borderRadius: '16px',
                    left: activeTab === 'backend' ? '0' : 
                          activeTab === 'frontend' ? '25%' :
                          activeTab === 'ai' ? '50%' : '75%',
                    width: '25%',
                    height: 'calc(100% - 6px)',
                    top: '3px',
                    zIndex: 0,
                    background: activeTab === 'backend' ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.3), rgba(25, 118, 210, 0.1))' :
                               activeTab === 'frontend' ? 'linear-gradient(135deg, rgba(233, 30, 99, 0.3), rgba(233, 30, 99, 0.1))' :
                               activeTab === 'ai' ? 'linear-gradient(135deg, rgba(156, 39, 176, 0.3), rgba(156, 39, 176, 0.1))' :
                               'linear-gradient(135deg, rgba(76, 175, 80, 0.3), rgba(76, 175, 80, 0.1))',
                    backdropFilter: 'blur(5px)',
                    border: activeTab === 'backend' ? '1px solid rgba(25, 118, 210, 0.3)' :
                            activeTab === 'frontend' ? '1px solid rgba(233, 30, 99, 0.3)' :
                            activeTab === 'ai' ? '1px solid rgba(156, 39, 176, 0.3)' : 
                            '1px solid rgba(76, 175, 80, 0.3)',
                    boxShadow: activeTab === 'backend' ? '0 5px 15px rgba(25, 118, 210, 0.15)' :
                               activeTab === 'frontend' ? '0 5px 15px rgba(233, 30, 99, 0.15)' :
                               activeTab === 'ai' ? '0 5px 15px rgba(156, 39, 176, 0.15)' :
                               '0 5px 15px rgba(76, 175, 80, 0.15)',
                  }}/>
                  {(['backend', 'frontend', 'ai', 'blockchain'] as const).map((tab) => (
                    <Button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      sx={{ 
                        py: 1.5, 
                        px: 3,
                        minWidth: '140px',
                        borderRadius: '16px',
                        color: 'white',
                        fontWeight: activeTab === tab ? 700 : 400,
                        fontSize: '0.95rem',
                        textTransform: 'capitalize',
                        position: 'relative',
                        zIndex: 1,
                        transition: 'all 0.3s',
                        '&:hover': {
                          bgcolor: 'transparent',
                          color: 'white',
                        }
                      }}
                    >
                      <Box sx={{ 
                        mr: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        color: activeTab === tab ? 
                          (tab === 'backend' ? '#1a73e8' :
                           tab === 'frontend' ? '#e91e63' :
                           tab === 'ai' ? '#9c27b0' : '#4caf50') : 'rgba(255,255,255,0.5)'
                      }}>
                        {tab === 'backend' && <Cloud fontSize="small" />}
                        {tab === 'frontend' && <Language fontSize="small" />}
                        {tab === 'ai' && <AnalyticsIcon fontSize="small" />}
                        {tab === 'blockchain' && <ShieldIcon fontSize="small" />}
                      </Box>
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </Button>
                  ))}
                </Paper>
              </motion.div>
            </Box>
            
            {/* Tech Showcase Area */}
            <Box 
              sx={{ 
                minHeight: '60vh',
                position: 'relative'
              }}
            >
              {/* Tab content with smooth transitions */}
              {(['backend', 'frontend', 'ai', 'blockchain'] as const).map((tab) => (
                <motion.div
                  key={tab}
                  initial={false}
                  animate={{ 
                    opacity: activeTab === tab ? 1 : 0,
                    y: activeTab === tab ? 0 : 20,
                    scale: activeTab === tab ? 1 : 0.95,
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  style={{ 
                    position: activeTab === tab ? 'relative' : 'absolute',
                    width: '100%',
                    top: 0,
                    display: activeTab === tab ? 'block' : 'none',
                    zIndex: activeTab === tab ? 2 : 1
                  }}
                >
                  <Grid container spacing={3}>
                    {technologies[tab].map((tech: TechItem, index: number) => (
                      <Grid item xs={12} sm={6} key={tech.name}>
                        <motion.div
                          initial={{ y: 30, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                          <motion.div
                            whileHover={{ 
                              y: -8, 
                              boxShadow: tab === 'backend' ? '0 15px 30px rgba(25, 118, 210, 0.2)' :
                                        tab === 'frontend' ? '0 15px 30px rgba(233, 30, 99, 0.2)' :
                                        tab === 'ai' ? '0 15px 30px rgba(156, 39, 176, 0.2)' :
                                        '0 15px 30px rgba(76, 175, 80, 0.2)',
                            }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            style={{ borderRadius: '24px', cursor: 'pointer' }}
                            onClick={() => handleTechClick(tech)}
                          >
                            <Paper
                              elevation={0}
                              sx={{
                                p: 3.5,
                                borderRadius: '24px',
                                overflow: 'hidden',
                                height: '100%',
                                background: 'rgba(30, 30, 35, 0.5)',
                                backdropFilter: 'blur(10px)',
                                border: tab === 'backend' ? '1px solid rgba(25, 118, 210, 0.2)' :
                                       tab === 'frontend' ? '1px solid rgba(233, 30, 99, 0.2)' :
                                       tab === 'ai' ? '1px solid rgba(156, 39, 176, 0.2)' :
                                       '1px solid rgba(76, 175, 80, 0.2)',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                                "&:hover": {
                                  borderRadius: '24px',
                                }
                              }}
                            >
                              {/* Decorative glowing orb */}
                              <Box sx={{ 
                                position: 'absolute', 
                                width: '150px', 
                                height: '150px', 
                                background: tab === 'backend' ? 'radial-gradient(circle, rgba(25, 118, 210, 0.15) 0%, rgba(0, 0, 0, 0) 70%)' :
                                           tab === 'frontend' ? 'radial-gradient(circle, rgba(233, 30, 99, 0.15) 0%, rgba(0, 0, 0, 0) 70%)' :
                                           tab === 'ai' ? 'radial-gradient(circle, rgba(156, 39, 176, 0.15) 0%, rgba(0, 0, 0, 0) 70%)' :
                                           'radial-gradient(circle, rgba(76, 175, 80, 0.15) 0%, rgba(0, 0, 0, 0) 70%)',
                                top: '-70px',
                                right: '-70px',
                                borderRadius: '50%',
                                zIndex: 0
                              }} />
                              
                              <motion.div
                                initial={{ rotate: 0 }}
                                animate={{ rotate: 360 }}
                                transition={{ 
                                  duration: 60, 
                                  repeat: Infinity, 
                                  ease: "linear" 
                                }}
                                style={{ 
                                  position: 'absolute',
                                  inset: '0',
                                  overflow: 'hidden',
                                  zIndex: 0,
                                  opacity: 0.03,
                                  borderRadius: '24px'
                                }}
                              >
                                <svg width="100%" height="100%" viewBox="0 0 800 800">
                                  <rect width="100%" height="100%" fill="none" />
                                  <circle cx="400" cy="400" r="200" stroke="white" strokeWidth="0.5" fill="none" />
                                  <circle cx="400" cy="400" r="300" stroke="white" strokeWidth="0.5" fill="none" />
                                  <circle cx="400" cy="400" r="350" stroke="white" strokeWidth="0.5" fill="none" />
                                  <line x1="0" y1="400" x2="800" y2="400" stroke="white" strokeWidth="0.5" />
                                  <line x1="400" y1="0" x2="400" y2="800" stroke="white" strokeWidth="0.5" />
                                </svg>
                              </motion.div>
                              
                              {/* Content */}
                              <Box sx={{ position: 'relative', zIndex: 1, display: 'flex' }}>
                                <Avatar 
                                  sx={{ 
                                    bgcolor: tab === 'backend' ? 'rgba(25, 118, 210, 0.15)' :
                                            tab === 'frontend' ? 'rgba(233, 30, 99, 0.15)' :
                                            tab === 'ai' ? 'rgba(156, 39, 176, 0.15)' :
                                            'rgba(76, 175, 80, 0.15)', 
                                    color: tab === 'backend' ? '#1a73e8' :
                                           tab === 'frontend' ? '#e91e63' :
                                           tab === 'ai' ? '#9c27b0' :
                                           '#4caf50',
                                    width: 60,
                                    height: 60,
                                    mr: 2.5,
                                    boxShadow: tab === 'backend' ? '0 4px 12px rgba(25, 118, 210, 0.3)' :
                                              tab === 'frontend' ? '0 4px 12px rgba(233, 30, 99, 0.3)' :
                                              tab === 'ai' ? '0 4px 12px rgba(156, 39, 176, 0.3)' :
                                              '0 4px 12px rgba(76, 175, 80, 0.3)'
                                  }}
                                >
                                  {tech.icon}
                                </Avatar>
                                <Box>
                                  <Typography 
                                    variant="h6" 
                                    sx={{ 
                                      fontWeight: 'bold', 
                                      mb: 0.5,
                                      background: tab === 'backend' ? 'linear-gradient(90deg, #1a73e8, #64b5f6)' :
                                                tab === 'frontend' ? 'linear-gradient(90deg, #e91e63, #f48fb1)' :
                                                tab === 'ai' ? 'linear-gradient(90deg, #9c27b0, #ce93d8)' :
                                                'linear-gradient(90deg, #4caf50, #81c784)',
                                      WebkitBackgroundClip: 'text',
                                      WebkitTextFillColor: 'transparent',
                                      backgroundClip: 'text'
                                    }}
                                  >
                                    {tech.name}
                                  </Typography>
                                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                    {tech.description}
                                  </Typography>
                                </Box>
                              </Box>
                              
                              {/* Divider and status */}
                              <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                mt: 3,
                                pt: 2,
                                borderTop: '1px solid rgba(255,255,255,0.05)'
                              }}>
                                <motion.div
                                  animate={{ 
                                    x: [0, 5, 0], 
                                    opacity: [0.5, 1, 0.5] 
                                  }}
                                  transition={{ 
                                    duration: 2,
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    ease: "easeInOut",
                                    delay: index * 0.5
                                  }}
                                >
                                  <Typography 
                                    variant="caption" 
                                    sx={{ 
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 0.5,
                                      color: 'rgba(255,255,255,0.5)'
                                    }}
                                  >
                                    <Box 
                                      sx={{ 
                                        width: 6, 
                                        height: 6, 
                                        borderRadius: '50%',
                                        bgcolor: '#4caf50'
                                      }}
                                    />
                                    Active & Running
                                  </Typography>
                                </motion.div>
                                <Chip 
                                  label="Production Ready" 
                                  size="small"
                                  sx={{ 
                                    bgcolor: 'rgba(76, 175, 80, 0.1)',
                                    color: '#81c784',
                                    border: '1px solid rgba(76, 175, 80, 0.2)',
                                    fontSize: '0.7rem'
                                  }} 
                                />
                              </Box>
                            </Paper>
                          </motion.div>
                        </motion.div>
                      </Grid>
                    ))}
                  </Grid>
                  
                  {/* Tab-specific feature highlight */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        mt: 5,
                        p: 3,
                        borderRadius: '20px',
                        background: 'rgba(25,25,30,0.5)',
                        backdropFilter: 'blur(10px)',
                        border: tab === 'backend' ? '1px solid rgba(25, 118, 210, 0.2)' :
                               tab === 'frontend' ? '1px solid rgba(233, 30, 99, 0.2)' :
                               tab === 'ai' ? '1px solid rgba(156, 39, 176, 0.2)' :
                               '1px solid rgba(76, 175, 80, 0.2)',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ 
                          mr: 2,
                          p: 1,
                          borderRadius: '12px',
                          display: 'flex',
                          bgcolor: tab === 'backend' ? 'rgba(25, 118, 210, 0.1)' :
                                  tab === 'frontend' ? 'rgba(233, 30, 99, 0.1)' :
                                  tab === 'ai' ? 'rgba(156, 39, 176, 0.1)' :
                                  'rgba(76, 175, 80, 0.1)',
                        }}>
                          {tab === 'backend' && <Cloud sx={{ color: '#1a73e8' }} />}
                          {tab === 'frontend' && <Language sx={{ color: '#e91e63' }} />}
                          {tab === 'ai' && <AnalyticsIcon sx={{ color: '#9c27b0' }} />}
                          {tab === 'blockchain' && <ShieldIcon sx={{ color: '#4caf50' }} />}
                        </Box>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 'bold',
                            color: tab === 'backend' ? '#64b5f6' :
                                   tab === 'frontend' ? '#f48fb1' :
                                   tab === 'ai' ? '#ce93d8' :
                                   '#81c784',
                          }}
                        >
                          {tab === 'backend' && 'High-Performance Infrastructure'}
                          {tab === 'frontend' && 'Responsive & Intuitive Interfaces'}
                          {tab === 'ai' && 'Advanced Medical Imaging Analysis'}
                          {tab === 'blockchain' && 'Immutable Medical Record Security'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                        {tab === 'backend' && 
                          'Our backend infrastructure powers secure, high-performance medical data processing with sub-100ms response times, automatic scaling, and redundant storage systems that ensure 99.99% uptime for critical healthcare operations.'}
                        {tab === 'frontend' && 
                          'Our medical-grade interfaces incorporate accessibility standards, adaptive layouts, and intuitive workflows specifically designed for healthcare professionals, with offline capability and real-time updates.'}
                        {tab === 'ai' && 
                          'Our AI models achieve 95%+ diagnostic accuracy through deep learning algorithms trained on diverse medical datasets, with explainable AI features that provide transparency into the diagnostic process.'}
                        {tab === 'blockchain' && 
                          'Using Ethereum Sepolia, we create immutable audit trails for all medical data access and modifications, ensuring regulatory compliance while providing transparent data governance for patients and providers.'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                        {tab === 'backend' && (
                          <>
                            <Chip size="small" label="High Availability" sx={{ bgcolor: 'rgba(25, 118, 210, 0.1)', color: '#64b5f6', border: '1px solid rgba(25, 118, 210, 0.2)' }} />
                            <Chip size="small" label="Auto Scaling" sx={{ bgcolor: 'rgba(25, 118, 210, 0.1)', color: '#64b5f6', border: '1px solid rgba(25, 118, 210, 0.2)' }} />
                            <Chip size="small" label="Real-time Processing" sx={{ bgcolor: 'rgba(25, 118, 210, 0.1)', color: '#64b5f6', border: '1px solid rgba(25, 118, 210, 0.2)' }} />
                          </>
                        )}
                        {tab === 'frontend' && (
                          <>
                            <Chip size="small" label="Responsive Design" sx={{ bgcolor: 'rgba(233, 30, 99, 0.1)', color: '#f48fb1', border: '1px solid rgba(233, 30, 99, 0.2)' }} />
                            <Chip size="small" label="Cross-platform" sx={{ bgcolor: 'rgba(233, 30, 99, 0.1)', color: '#f48fb1', border: '1px solid rgba(233, 30, 99, 0.2)' }} />
                            <Chip size="small" label="Accessibility" sx={{ bgcolor: 'rgba(233, 30, 99, 0.1)', color: '#f48fb1', border: '1px solid rgba(233, 30, 99, 0.2)' }} />
                          </>
                        )}
                        {tab === 'ai' && (
                          <>
                            <Chip size="small" label="Deep Learning" sx={{ bgcolor: 'rgba(156, 39, 176, 0.1)', color: '#ce93d8', border: '1px solid rgba(156, 39, 176, 0.2)' }} />
                            <Chip size="small" label="Neural Networks" sx={{ bgcolor: 'rgba(156, 39, 176, 0.1)', color: '#ce93d8', border: '1px solid rgba(156, 39, 176, 0.2)' }} />
                            <Chip size="small" label="Explainable AI" sx={{ bgcolor: 'rgba(156, 39, 176, 0.1)', color: '#ce93d8', border: '1px solid rgba(156, 39, 176, 0.2)' }} />
                          </>
                        )}
                        {tab === 'blockchain' && (
                          <>
                            <Chip size="small" label="Immutable Records" sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#81c784', border: '1px solid rgba(76, 175, 80, 0.2)' }} />
                            <Chip size="small" label="Transparent Auditing" sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#81c784', border: '1px solid rgba(76, 175, 80, 0.2)' }} />
                            <Chip size="small" label="GDPR Compliant" sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#81c784', border: '1px solid rgba(76, 175, 80, 0.2)' }} />
                          </>
                        )}
                      </Box>
                    </Paper>
                  </motion.div>
                </motion.div>
              ))}
            </Box>
            
            {/* Bottom CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <Box 
                sx={{ 
                  mt: 8, 
                  textAlign: 'center',
                  position: 'relative'
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 3, sm: 5 },
                    borderRadius: '30px',
                    background: 'linear-gradient(135deg, rgba(26, 115, 232, 0.05) 0%, rgba(233, 30, 99, 0.05) 100%)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <Box sx={{ 
                    position: 'absolute',
                    width: '300px',
                    height: '300px',
                    background: 'radial-gradient(circle, rgba(233, 30, 99, 0.1) 0%, rgba(0, 0, 0, 0) 70%)',
                    top: '-150px',
                    right: '-150px',
                    borderRadius: '50%',
                    filter: 'blur(50px)',
                    zIndex: 0
                  }} />
                  
                  <Box sx={{ position: 'relative', zIndex: 1 }}>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        mb: 2, 
                        fontWeight: 'bold',
                        fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' },
                        background: 'linear-gradient(90deg, #1a73e8, #e91e63)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}
                    >
                      Powering the Next Generation of Medical AI
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        mb: 4, 
                        color: 'rgba(255,255,255,0.7)',
                        maxWidth: '700px',
                        mx: 'auto'
                      }}
                    >
                      Our integrated technology stack combines cutting-edge AI models, blockchain security, and responsive interfaces to deliver a complete ecosystem for medical diagnostics and research.
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', mb: 3 }}>
                      <Chip 
                        icon={<CodeIcon fontSize="small" />}
                        label="Open API" 
                        sx={{ 
                          bgcolor: 'rgba(25, 118, 210, 0.1)', 
                          color: '#64b5f6', 
                          border: '1px solid rgba(25, 118, 210, 0.2)',
                          px: 1
                        }} 
                      />
                      <Chip 
                        icon={<ShieldIcon fontSize="small" />}
                        label="HIPAA Compliant" 
                        sx={{ 
                          bgcolor: 'rgba(76, 175, 80, 0.1)', 
                          color: '#81c784', 
                          border: '1px solid rgba(76, 175, 80, 0.2)',
                          px: 1
                        }} 
                      />
                      <Chip 
                        icon={<AnalyticsIcon fontSize="small" />}
                        label="Real-time Analysis" 
                        sx={{ 
                          bgcolor: 'rgba(156, 39, 176, 0.1)', 
                          color: '#ce93d8', 
                          border: '1px solid rgba(156, 39, 176, 0.2)',
                          px: 1
                        }} 
                      />
                    </Box>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        variant="contained"
                        size="large"
                        onClick={() => window.open('https://docs.google.com/document/d/1UeKXzNfEo3mIiGoLzh6U9drRb-Jt7RUqQz3Lzfblj5w', '_blank')}
                        sx={{ 
                          py: 1.5,
                          px: 4,
                          borderRadius: '12px',
                          background: 'linear-gradient(90deg, #1a73e8, #e91e63)',
                          boxShadow: '0 10px 20px rgba(0,0,0,0.15), 0 3px 6px rgba(0,0,0,0.1)',
                          fontWeight: 'bold',
                          '&:hover': {
                            background: 'linear-gradient(90deg, #1565c0, #c2185b)',
                          }
                        }}
                      >
                        Explore Documentation
                      </Button>
                    </motion.div>
                  </Box>
                </Paper>
              </Box>
            </motion.div>
          </Container>
        </Box>
        
        {/* Our Team Section */}
        <Box 
          sx={{
            py: 10,
            bgcolor: '#121212',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Container maxWidth="lg">
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Typography 
                variant="h2" 
                align="center" 
                component="h2"
                sx={{ 
                  fontWeight: 'bold',
                  mb: 2,
                  background: 'linear-gradient(90deg, #5e72e4 0%, #e91e63 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Meet Our Team
              </Typography>
              <Typography 
                variant="body1" 
                align="center" 
                sx={{ 
                  mb: 8, 
                  maxWidth: '800px', 
                  mx: 'auto',
                  color: 'white',
                  fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                  fontSize: '1.1rem',
                  fontWeight: 300,
                  letterSpacing: '0.3px',
                  lineHeight: 1.6
                }}
              >
                Our dedicated team of professionals is committed to revolutionizing healthcare through
                innovative AI solutions and blockchain technology.
              </Typography>
              
              <Grid container spacing={5} justifyContent="center">
                {[
                  {
                    name: 'Omar Bouhaddach',
                    role: 'Co-Founder',
                    image: OmarProfileImg,
                    bio: 'Second year student in Artificial Intelligence and Emerging Technologies. Passionate about AI innovation in healthcare with expertise in developing intelligent diagnostic solutions.',
                    email: 'om.bouhaddach@edu.umi.ac.ma',
                    linkedin: 'https://www.linkedin.com/in/omar-bouhaddach-7420a02b4/',
                    github: 'https://github.com/bugshadow',
                    portfolio: 'https://bouhaddach.vercel.app/',
                    color: '#5e72e4'
                  },
                  {
                    name: 'Chadi Belhadj ',
                    role: 'Co-Founder',
                    image: ChadiProfileImg,
                    bio: 'Second year student in Artificial Intelligence and Emerging Technologies. Focused on blockchain implementation and security for medical data management systems.',
                    email: 'belhadjchadi@gmail.com',
                    linkedin: 'https://www.linkedin.com/in/chadi-belhadj-856a33305/',
                    github: 'https://github.com/ChadiBelhadj',
                    portfolio: 'https://chadi.com',
                    color: '#e91e63'
                  }
                ].map((member, index) => (
                  <Grid item xs={12} md={6} key={member.name}>
                    <FadeInWhenVisible delay={index * 0.3}>
                      <motion.div
                        whileHover={{ 
                          translateY: -10,
                          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <Paper
                          elevation={6}
                          sx={{
                            borderRadius: 4,
                            overflow: 'hidden',
                            bgcolor: '#1e1e1e',
                            border: `1px solid rgba(255,255,255,0.05)`,
                            height: '100%',
                            position: 'relative'
                          }}
                        >
                          <Box sx={{ 
                            position: 'relative', 
                            height: 280,
                            overflow: 'hidden',
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              width: '100%',
                              height: '50%',
                              background: `linear-gradient(to top, #1e1e1e, transparent)`,
                              zIndex: 1
                            }
                          }}>
                            <Box 
                              component="img"
                              src={member.image}
                              alt={member.name}
                              sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                objectPosition: 'center 30%', // Adjust to center on face
                                filter: 'brightness(0.85)'
                              }}
                              onError={(e) => {
                                // Fallback if image doesn't load
                                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=${member.color.replace('#', '')}&color=fff&size=280`;
                              }}
                            />
                            <Box sx={{ 
                              position: 'absolute', 
                              bottom: 0, 
                              left: 0, 
                              width: '100%', 
                              p: 3,
                              zIndex: 2
                            }}>
                              <Typography 
                                variant="h4" 
                                component="h3" 
                                sx={{ 
                                  fontWeight: 'bold',
                                  color: 'white',
                                  textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                  fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                                  letterSpacing: '0.5px'
                                }}
                              >
                                {member.name}
                              </Typography>
                              <Typography 
                                variant="subtitle1" 
                                sx={{ 
                                  color: 'rgba(255,255,255,0.9)',
                                  fontWeight: 'medium',
                                  textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                  fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                                  letterSpacing: '0.3px'
                                }}
                              >
                                {member.role}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box sx={{ p: 3 }}>
                            <Typography 
                              variant="body2" 
                              paragraph
                              sx={{
                                fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                                lineHeight: 1.6,
                                fontSize: '0.95rem',
                                color: 'white',
                                fontWeight: 300,
                                letterSpacing: '0.2px'
                              }}
                            >
                              {member.bio}
                            </Typography>
                            
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                mb: 3, 
                                p: 2.5, 
                                borderRadius: 2, 
                                bgcolor: 'rgba(255,255,255,0.05)', 
                                border: `1px solid rgba(${member.name === 'Omar Bouhaddach' ? '94, 114, 228' : '233, 30, 99'}, 0.2)`,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                  bgcolor: 'rgba(255,255,255,0.08)',
                                  transform: 'translateY(-3px)'
                                }
                              }}>
                                <EmailIcon sx={{ color: member.color, mr: 2, fontSize: 24 }} />
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="body2" sx={{ mb: 0.5, fontSize: '0.75rem', color: 'white', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 500 }}>
                                    EMAIL
                                  </Typography>
                                  <Typography variant="body2" sx={{ color: 'white', fontWeight: 'medium', letterSpacing: '0.2px' }}>
                                    {member.email}
                                  </Typography>
                                </Box>
                                <IconButton 
                                  component="a"
                                  href={`mailto:${member.email}`}
                                  rel="noopener noreferrer"
                                  aria-label="Send Email"
                                  size="small"
                                  sx={{ 
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    color: member.color,
                                    '&:hover': { 
                                      bgcolor: member.color,
                                      color: 'white'
                                    }
                                  }}
                                >
                                  <SendIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            
                            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                              <IconButton 
                                component="a"
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                sx={{ 
                                  bgcolor: 'rgba(255,255,255,0.05)',
                                  color: '#0077B5',
                                  '&:hover': { 
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    transform: 'translateY(-3px)'
                                  },
                                  transition: 'transform 0.2s'
                                }}
                              >
                                <LinkedInIcon />
                              </IconButton>
                              <IconButton 
                                component="a"
                                href={member.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                sx={{ 
                                  bgcolor: 'rgba(255,255,255,0.05)',
                                  color: 'white',
                                  '&:hover': { 
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    transform: 'translateY(-3px)'
                                  },
                                  transition: 'transform 0.2s'
                                }}
                              >
                                <GitHubIcon />
                              </IconButton>
                              <IconButton 
                                component="a"
                                href={member.portfolio}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Portfolio"
                                sx={{ 
                                  bgcolor: 'rgba(255,255,255,0.05)',
                                  color: member.color,
                                  '&:hover': { 
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    transform: 'translateY(-3px)'
                                  },
                                  transition: 'transform 0.2s'
                                }}
                              >
                                <LanguageIcon />
                              </IconButton>
                              <Box sx={{ flex: 1 }} />
                              <Button
                                component="a"
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="contained"
                                size="small"
                                startIcon={<LinkedInIcon />}
                                sx={{ 
                                  bgcolor: member.color,
                                  '&:hover': {
                                    bgcolor: member.color,
                                    filter: 'brightness(90%)',
                                  }
                                }}
                              >
                                View Profile
                              </Button>
                            </Box>
                          </Box>
                        </Paper>
                      </motion.div>
                    </FadeInWhenVisible>
                  </Grid>
                ))}
              </Grid>
            </Box>
            
            {/* Background SVG Decorations */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0.05,
                zIndex: 0,
                background: `radial-gradient(circle at 10% 20%, rgba(94, 114, 228, 0.3) 0%, transparent 20%),
                             radial-gradient(circle at 90% 80%, rgba(233, 30, 99, 0.3) 0%, transparent 20%)`
              }}
            />
          </Container>
        </Box>
        
        {/* FAQ Section */}
        <Box sx={{ 
          py: 10, 
          bgcolor: '#121212',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '5%',
            right: '5%',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(94, 114, 228, 0.15) 0%, rgba(94, 114, 228, 0) 70%)',
            zIndex: 0
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: '5%',
            left: '5%',
            width: '250px',
            height: '250px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(233, 30, 99, 0.15) 0%, rgba(233, 30, 99, 0) 70%)',
            zIndex: 0
          }
        }}>
          <Container maxWidth="lg">
            <FadeInWhenVisible>
              <Typography
                variant="h2"
                component="h2"
                align="center"
                sx={{ 
                  fontWeight: 'bold',
                  mb: 2,
                  background: 'linear-gradient(90deg, #5e72e4 0%, #e91e63 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  position: 'relative',
                  zIndex: 1
                }}
              >
                Frequently Asked Questions
              </Typography>
              <Typography
                variant="body1"
                align="center"
                sx={{ 
                  mb: 8, 
                  color: 'white',
                  fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                  fontSize: '1.1rem',
                  fontWeight: 300,
                  letterSpacing: '0.3px',
                  lineHeight: 1.6,
                  maxWidth: '800px',
                  mx: 'auto',
                  position: 'relative',
                  zIndex: 1
                }}
              >
                Find answers to common questions about our platform, data security, and AI-assisted healthcare solutions.
              </Typography>
            </FadeInWhenVisible>
            
            <Box sx={{ 
              maxWidth: 900, 
              mx: 'auto',
              position: 'relative',
              zIndex: 1,
              py: 5,
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: '50%',
                height: '100%',
                width: '4px',
                background: 'linear-gradient(to bottom, #5e72e4, #e91e63)',
                borderRadius: '4px',
                display: { xs: 'none', md: 'block' },
                zIndex: 0,
                opacity: 0.5,
                transform: 'translateX(-50%)',
                animation: 'pulseGlow 4s infinite alternate'
              },
              '@keyframes pulseGlow': {
                '0%': { boxShadow: '0 0 10px rgba(94, 114, 228, 0.4)' },
                '100%': { boxShadow: '0 0 20px rgba(233, 30, 99, 0.4)' }
              }
            }}>
              {[
                {
                  question: 'How is my data protected?',
                  answer: 'Your data is protected with AES-256 encryption both at rest and in transit. We implement blockchain-based audit trails and comply with GDPR and healthcare data protection regulations.',
                  icon: <ShieldIcon />,
                  color: '#5e72e4'
                },
                {
                  question: 'What user roles are available?',
                  answer: 'Our platform supports three primary roles: Doctors (who can upload and analyze medical images), Patients (who can view their diagnoses and schedule appointments), and Researchers (who have access to anonymized data for research purposes).',
                  icon: <GroupsIcon />,
                  color: '#e91e63'
                },
                {
                  question: 'How accurate is the AI analysis?',
                  answer: 'Our AI models achieve over 95% accuracy in most diagnostic categories, continuously improving through machine learning. All AI results are verified by healthcare professionals before final diagnosis.',
                  icon: <AnalyticsIcon />,
                  color: '#5e72e4'
                },
                {
                  question: 'Can I access the platform from any device?',
                  answer: 'Yes, our platform is fully responsive and accessible from any device with a modern web browser, including desktops, tablets, and smartphones.',
                  icon: <LocalHospitalIcon />,
                  color: '#e91e63'
                },
                {
                  question: 'How does the blockchain integration work?',
                  answer: 'We use Ethereum Sepolia for creating immutable audit trails of all data access and modifications. This ensures transparent data governance and maintains a verifiable history of all interactions with sensitive medical information.',
                  icon: <CodeIcon />,
                  color: '#5e72e4'
                },
                {
                  question: 'How is medical data anonymized for research?',
                  answer: 'We use advanced anonymization techniques that strip all personally identifiable information while preserving the medical relevance of the data. This process is compliant with healthcare regulations and undergoes regular security audits.',
                  icon: <ScienceIcon />,
                  color: '#e91e63'
                },
              ].map((faq, index) => (
                <FadeInWhenVisible key={faq.question} delay={index * 0.1}>
                  <Box 
                    sx={{ 
                      mb: 5, 
                      position: 'relative',
                      display: 'flex',
                      flexDirection: { xs: 'column', md: index % 2 === 0 ? 'row' : 'row-reverse' },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: { xs: 0, md: '100px' },
                        height: { xs: 0, md: '100px' },
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 70%)',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 0,
                        display: { xs: 'none', md: 'block' }
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 0, md: '20px' },
                        height: { xs: 0, md: '20px' },
                        borderRadius: '50%',
                        bgcolor: faq.color,
                        boxShadow: `0 0 15px ${faq.color}`,
                        opacity: 0.7,
                        zIndex: 1,
                        display: { xs: 'none', md: 'block' }
                      }
                    }}
                  >
                    <Box 
                      sx={{ 
                        width: { xs: '100%', md: '45%' },
                        position: 'relative',
                        zIndex: 2,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: { xs: 'none', md: 'translateY(-5px)' }
                        }
                      }}
                    >
                      <Accordion 
                        disableGutters
                        sx={{ 
                          bgcolor: '#1e1e1e', 
                          borderRadius: '12px !important',
                          overflow: 'hidden',
                          '&::before': {
                            display: 'none',
                          },
                          border: '1px solid rgba(255,255,255,0.05)',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            boxShadow: `0 8px 30px rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.3)`,
                            borderColor: `rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.2)`,
                            transform: 'translateY(-2px)'
                          },
                          '&.Mui-expanded': {
                            boxShadow: `0 10px 40px rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.2)`,
                            borderColor: `rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.3)`,
                            bgcolor: '#232323'
                          }
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon sx={{ color: faq.color }} />}
                          sx={{ 
                            borderRadius: 2,
                            p: 1,
                            '& .MuiAccordionSummary-content': {
                              display: 'flex',
                              alignItems: 'center',
                            },
                            '& .MuiAccordionSummary-expandIconWrapper': {
                              color: faq.color
                            }
                          }}
                        >
                          <Avatar 
                            sx={{ 
                              bgcolor: `rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.2)`,
                              color: faq.color,
                              mr: 2,
                              boxShadow: `0 4px 10px rgba(${faq.color === '#5e72e4' ? '94, 114, 228' : '233, 30, 99'}, 0.2)`
                            }}
                          >
                            {faq.icon}
                          </Avatar>
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              fontWeight: 500, 
                              color: 'white',
                              fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                            }}
                          >
                            {faq.question}
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails 
                          sx={{ 
                            px: 4, 
                            pb: 3, 
                            pt: 1, 
                            background: 'none',
                            color: 'white'
                          }}
                        >
                          <Typography 
                            variant="body1"
                            component="p"
                            sx={{
                              pl: { xs: 0, sm: 6 },
                              mt: 1,
                              color: 'rgba(255,255,255,0.8)',
                              fontSize: '0.95rem',
                              lineHeight: 1.7,
                              fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                              textAlign: 'left',
                              letterSpacing: '0.2px',
                              fontWeight: 'normal',
                              '& span, & a, & strong, & em, & b, & i': {
                                color: 'inherit',
                                textDecoration: 'none',
                                fontStyle: 'normal',
                                fontWeight: 'normal'
                              }
                            }}
                          >
                            {faq.answer}
                          </Typography>
                        </AccordionDetails>
                      </Accordion>
                    </Box>
                    
                    {/* Curved connection line - visible only on medium and larger screens */}
                    <Box
                      sx={{
                        width: '10%',
                        height: '100%',
                        position: 'relative',
                        display: { xs: 'none', md: 'block' }
                      }}
                    >
                      <svg 
                        width="100%" 
                        height="100%" 
                        viewBox="0 0 100 100" 
                        preserveAspectRatio="none"
                        style={{ 
                          position: 'absolute', 
                          top: 0, 
                          left: 0,
                          transform: index % 2 === 0 ? 'scaleX(1)' : 'scaleX(-1)'
                        }}
                      >
                        <path
                          d={`M ${index % 2 === 0 ? '100 50' : '0 50'} Q ${index % 2 === 0 ? '60 80' : '40 20'}, ${index % 2 === 0 ? '0 50' : '100 50'}`}
                          fill="none"
                          stroke={faq.color}
                          strokeWidth="2"
                          strokeDasharray="5,5"
                          style={{ opacity: 0.6 }}
                        />
                      </svg>
                    </Box>
                    
                    {/* Empty space on the other side for desktop - makes cards take up only 45% width */}
                    <Box 
                      sx={{ 
                        width: { xs: '100%', md: '45%' },
                        display: { xs: 'none', md: 'block' }
                      }}
                    />
                  </Box>
                </FadeInWhenVisible>
              ))}
            </Box>
            
            <FadeInWhenVisible delay={0.4}>
              <Box 
                sx={{ 
                  mt: 8, 
                  p: 5, 
                  borderRadius: 4, 
                  textAlign: 'center',
                  bgcolor: '#1e1e1e',
                  border: '1px solid rgba(255,255,255,0.05)',
                  maxWidth: 700,
                  mx: 'auto',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '4px',
                    background: 'linear-gradient(90deg, #5e72e4, #e91e63)'
                  }
                }}
              >
                <LiveHelpIcon sx={{ fontSize: 50, color: '#e91e63', mb: 2 }} />
                <Typography 
                  variant="h4" 
                  sx={{ 
                    mb: 2, 
                    fontWeight: 'bold',
                    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                  }}
                >
                  Still Have Questions?
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 4, 
                    color: 'rgba(255,255,255,0.7)',
                    maxWidth: 500,
                    mx: 'auto',
                    fontSize: '1rem',
                    lineHeight: 1.6
                  }}
                >
                  Our support team is available 24/7 to answer any additional questions you may have about our platform or services.
                </Typography>
                <Button 
                  variant="contained" 
                  startIcon={<SupportAgentIcon />}
                  sx={{ 
                    px: 4, 
                    py: 1.5, 
                    borderRadius: 2,
                    bgcolor: '#5e72e4',
                    fontWeight: 500,
                    boxShadow: '0 4px 15px rgba(94, 114, 228, 0.4)',
                    '&:hover': {
                      bgcolor: '#4a5ad4',
                      boxShadow: '0 6px 20px rgba(94, 114, 228, 0.6)',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Contact Support
                </Button>
              </Box>
            </FadeInWhenVisible>
          </Container>
        </Box>
        
        {/* Footer */}
        <Box sx={{ 
          position: 'relative',
          bgcolor: '#0a0a0a', 
          overflow: 'hidden',
          pt: 15,
          pb: 6
        }}>
          {/* Wave Shape Divider */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              overflow: 'hidden',
              lineHeight: 0,
              transform: 'rotate(180deg)',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              style={{
                position: 'relative',
                display: 'block',
                width: 'calc(130% + 1.3px)',
                height: '120px',
                transform: 'rotateY(180deg)'
              }}
            >
              <path
                d="M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V95.8C1132.19,118.92,1055.71,111.31,985.66,92.83Z"
                style={{
                  fill: '#121212',
                }}
              ></path>
            </svg>
          </Box>
          
          {/* Lighting Effects */}
          <Box
            sx={{
              position: 'absolute',
              top: '15%',
              right: '5%',
              width: '300px',
              height: '300px',
              borderRadius: '38% 62% 63% 37% / 41% 44% 56% 59%',
              background: 'radial-gradient(circle, rgba(94, 114, 228, 0.2) 0%, rgba(94, 114, 228, 0) 70%)',
              animation: 'floatingBlob 20s ease-in-out infinite alternate',
              opacity: 0.5,
              zIndex: 0
            }}
          />
          
          <Box
            sx={{
              position: 'absolute',
              bottom: '20%',
              left: '10%',
              width: '300px',
              height: '300px',
              borderRadius: '38% 62% 70% 30% / 41% 52% 48% 59%',
              background: 'radial-gradient(circle, rgba(233, 30, 99, 0.2) 0%, rgba(233, 30, 99, 0) 70%)',
              animation: 'floatingBlob 15s ease-in-out infinite alternate-reverse',
              opacity: 0.5,
              zIndex: 0
            }}
          />
          
          {/* Particles */}
          <Box sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            zIndex: 0,
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '10%',
              left: '5%',
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              background: '#5e72e4',
              boxShadow: '0 0 10px 2px #5e72e4',
              animation: 'floatParticle 10s ease-in-out infinite alternate'
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: '30%',
              right: '10%',
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: '#e91e63',
              boxShadow: '0 0 15px 3px #e91e63',
              animation: 'floatParticle 14s ease-in-out infinite alternate-reverse'
            },
            '@keyframes floatParticle': {
              '0%': { transform: 'translate(0, 0)' },
              '100%': { transform: 'translate(100px, 50px)' }
            }
          }}>
            {[...Array(20)].map((_, i) => (
              <Box
                key={i}
                sx={{
                  position: 'absolute',
                  width: Math.random() * 3 + 1 + 'px',
                  height: Math.random() * 3 + 1 + 'px',
                  backgroundColor: i % 2 === 0 ? 'rgba(94, 114, 228, 0.6)' : 'rgba(233, 30, 99, 0.6)',
                  borderRadius: '50%',
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  boxShadow: i % 2 === 0 ? '0 0 10px 1px rgba(94, 114, 228, 0.4)' : '0 0 10px 1px rgba(233, 30, 99, 0.4)',
                  animation: `floatingParticle ${Math.random() * 15 + 10}s ease-in-out infinite alternate ${Math.random() * 5}s`,
                }}
              />
            ))}
          </Box>

          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid container spacing={8}>
              {/* Logo & About Section */}
              <Grid item xs={12} md={5}>
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: 'bold',
                      mb: 1,
                      display: 'flex',
                      alignItems: 'center',
                      background: 'linear-gradient(90deg, #5e72e4 0%, #e91e63 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    <HealthAndSafetyIcon sx={{ 
                      mr: 1, 
                      fontSize: 38,
                      background: 'linear-gradient(90deg, #5e72e4 0%, #e91e63 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }} /> 
                    MedVerse
                  </Typography>
                  <Box sx={{ 
                    width: 80, 
                    height: 4, 
                    background: 'linear-gradient(90deg, #5e72e4, #e91e63)', 
                    mb: 3, 
                    borderRadius: 2,
                    position: 'relative',
                    overflow: 'hidden',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '30%',
                      height: '100%',
                      background: 'rgba(255, 255, 255, 0.5)',
                      animation: 'lineShine 2.5s infinite',
                      transform: 'skewX(-20deg)'
                    },
                    '@keyframes lineShine': {
                      '0%': { left: '-30%' },
                      '100%': { left: '130%' }
                    }
                  }} />
                  <Typography sx={{ color: 'rgba(255,255,255,0.8)', mb: 4, lineHeight: 1.7, fontSize: '0.95rem', maxWidth: 450 }}>
                    Our cutting-edge platform combines advanced AI technologies with blockchain security to revolutionize 
                    medical diagnostics, enabling faster, more accurate healthcare outcomes for patients worldwide.
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    {[
                      { icon: <FacebookIcon />, color: '#3b5998', hoverColor: '#5e72e4' },
                      { icon: <TwitterIcon />, color: '#1da1f2', hoverColor: '#e91e63' },
                      { icon: <LinkedInIcon />, color: '#0077b5', hoverColor: '#5e72e4' },
                      { icon: <InstagramIcon />, color: '#e1306c', hoverColor: '#e91e63' },
                    ].map((social, index) => (
                      <Tooltip key={index} title={`Follow us on ${['Facebook', 'Twitter', 'LinkedIn', 'Instagram'][index]}`} arrow placement="top">
                        <IconButton 
                          sx={{ 
                            bgcolor: 'rgba(255,255,255,0.05)',
                            color: 'white',
                            position: 'relative',
                            overflow: 'hidden',
                            transition: 'all 0.3s ease',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: '100%',
                              height: '100%',
                              background: social.color,
                              opacity: 0,
                              transition: 'opacity 0.3s ease',
                              zIndex: 0
                            },
                            '&:hover': { 
                              bgcolor: social.hoverColor,
                              transform: 'translateY(-3px)',
                              boxShadow: `0 5px 15px rgba(0,0,0,0.3), 0 0 15px ${social.hoverColor}40`,
                              '& svg': {
                                transform: 'scale(1.15)'
                              }
                            },
                            '& svg': {
                              position: 'relative',
                              zIndex: 1,
                              transition: 'transform 0.3s ease'
                            }
                          }}
                        >
                          {social.icon}
                        </IconButton>
                      </Tooltip>
                    ))}
                  </Box>
                  
                  <Box
                    sx={{
                      mt: 5,
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: 'center',
                      gap: 1,
                      p: 2,
                      borderRadius: 3,
                      background: 'linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.03))',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Box 
                      component="img"
                      src={OmarProfileImg}
                      alt="Founder"
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        border: '2px solid rgba(94, 114, 228, 0.5)',
                        boxShadow: '0 0 0 4px rgba(94, 114, 228, 0.1)'
                      }}
                    />
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontStyle: 'italic', flex: 1 }}>
                      "Our mission is to harness AI technology to democratize access to accurate medical diagnostics worldwide."
                    </Typography>
                    <Avatar sx={{ bgcolor: 'rgba(233, 30, 99, 0.2)', color: '#e91e63' }}>
                      <StarIcon fontSize="small" />
                    </Avatar>
                  </Box>
                </Box>
              </Grid>

              {/* Quick Links */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    mb: 3, 
                    fontWeight: 'bold',
                    position: 'relative',
                    display: 'inline-block',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: -8,
                      left: 0,
                      width: 40,
                      height: 3,
                      borderRadius: 4,
                      background: 'linear-gradient(90deg, #5e72e4, #e91e63)'
                    }
                  }}
                >
                  Explore
                </Typography>
                
                <List sx={{ p: 0 }}>
                  {[
                    { name: 'Home', path: '/' },
                    { name: 'Features', path: '/features' },
                    { name: 'About Us', path: '/about' },
                    { name: 'Documentation', path: '/docs' },
                    { name: 'Login', path: '/login' },
                    { name: 'Register', path: '/register' }
                  ].map((item) => (
                    <ListItem 
                      key={item.name} 
                      sx={{ 
                        p: 0, 
                        mb: 1.5,
                      }}
                    >
                      <ListItemButton 
                        onClick={() => navigate(item.path)}
                        sx={{ 
                          p: 0,
                          '&:hover': {
                            background: 'none',
                            '& .MuiTypography-root': {
                              color: '#e91e63',
                              transform: 'translateX(5px)'
                            },
                            '& .MuiSvgIcon-root': {
                              color: '#e91e63',
                              opacity: 1
                            }
                          }
                        }}
                      >
                        <ArrowRightIcon 
                          sx={{ 
                            mr: 1, 
                            fontSize: 18, 
                            color: 'rgba(255,255,255,0.5)',
                            transition: 'all 0.3s ease',
                            opacity: 0.6
                          }} 
                        />
                        <Typography 
                          sx={{ 
                            color: 'rgba(255,255,255,0.8)', 
                            fontSize: '0.95rem',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          {item.name}
                       </Typography>
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Grid>

              {/* Our Domain Section - Replacing Contact section */}
              <Grid item xs={12} md={4}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    mb: 3, 
                    fontWeight: 'bold',
                    position: 'relative',
                    display: 'inline-block',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: -8,
                      left: 0,
                      width: 40,
                      height: 3,
                      borderRadius: 4,
                      background: 'linear-gradient(90deg, #5e72e4, #e91e63)'
                    }
                  }}
                >
                  Medical AI
                </Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  gap: 2,
                  '@keyframes pulse': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.05)' },
                    '100%': { transform: 'scale(1)' }
                  },
                  '@keyframes float': {
                    '0%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                    '100%': { transform: 'translateY(0px)' }
                  },
                  '@keyframes heartbeat': {
                    '0%': { transform: 'scale(1)' },
                    '25%': { transform: 'scale(1.1)' },
                    '50%': { transform: 'scale(1)' },
                    '75%': { transform: 'scale(1.1)' },
                    '100%': { transform: 'scale(1)' }
                  },
                  animation: 'float 6s ease-in-out infinite'
                }}>
                  <Box 
                    component="svg"
                    viewBox="0 0 200 200"
                    width="180"
                    height="180"
                    sx={{ mb: 1 }}
                  >
                    {/* Background circle */}
                    <circle cx="100" cy="100" r="80" fill="#122338" />
                    
                    {/* Robot head */}
                    <rect x="65" y="45" width="70" height="60" rx="10" fill="#1976d2" />
                    <rect x="60" y="45" width="80" height="10" rx="5" fill="#0d47a1" />
                    
                    {/* Robot face */}
                    <g>
                      {/* Eyes */}
                      <rect x="75" y="60" width="20" height="10" rx="2" fill="#4fc3f7" />
                      <rect x="105" y="60" width="20" height="10" rx="2" fill="#4fc3f7" />
                      
                      {/* Mouth/speaker */}
                      <rect x="85" y="80" width="30" height="5" rx="2" fill="#ffffff" />
                      <rect x="80" y="90" width="40" height="3" rx="1" fill="#ffffff" />
                    </g>
                    
                    {/* Antenna */}
                    <line x1="100" y1="45" x2="100" y2="30" stroke="#64b5f6" strokeWidth="2" />
                    <circle cx="100" cy="25" r="5" fill="#e91e63" />
                    
                    {/* Robot body */}
                    <rect x="70" y="110" width="60" height="50" rx="5" fill="#0d47a1" />
                    <rect x="75" y="115" width="50" height="40" rx="3" fill="#1565c0" />
                    
                    {/* Screen with AI */}
                    <rect x="80" y="120" width="40" height="30" rx="2" fill="#122338" />
                    <line x1="85" y1="130" x2="115" y2="130" stroke="#64ffda" strokeWidth="1" strokeDasharray="2" />
                    <line x1="85" y1="140" x2="115" y2="140" stroke="#64ffda" strokeWidth="1" strokeDasharray="2" />
                    <text x="100" y="138" fill="#4fc3f7" fontSize="12" textAnchor="middle">AI</text>
                    <circle cx="90" cy="135" r="2" fill="#e91e63" />
                    <circle cx="110" cy="135" r="2" fill="#e91e63" />
                    
                    {/* Robot arms */}
                    <path d="M70,125 C60,125 50,135 45,145" stroke="#1565c0" strokeWidth="5" strokeLinecap="round" />
                    <path d="M130,125 C140,125 150,135 155,145" stroke="#1565c0" strokeWidth="5" strokeLinecap="round" />
                    
                    {/* Medical symbol */}
                    <g style={{ animation: 'pulse 2s infinite' }}>
                      <rect x="95" y="170" width="10" height="1" fill="#ffffff" />
                      <rect x="95" y="173" width="10" height="1" fill="#ffffff" />
                    </g>
                  </Box>
                  
                  <Typography variant="body1" sx={{ 
                    color: 'rgba(255,255,255,0.9)', 
                    textAlign: 'center',
                    fontWeight: 500,
                    mt: 1
                  }}>
                    GAIN LIVES
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            {/* Newsletter and Copyright */}
            <Box sx={{ 
              mt: 5, 
              pt: 3, 
              borderTop: '1px solid rgba(255,255,255,0.1)',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: -2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '40%',
                height: 1,
                background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.1), rgba(255,255,255,0))'
              }
            }}>
              <Box sx={{ 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                pb: 2,
              }}>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: 'rgba(255,255,255,0.7)',
                    fontWeight: 500,
                    letterSpacing: '0.3px'
                  }}
                >
                  © {new Date().getFullYear()} MedVerse. All rights reserved.
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    mt: 1, 
                    color: 'rgba(255,255,255,0.6)',
                    fontStyle: 'italic'
                  }}
                >
                  Designed and Developed with <Box component="span" sx={{ color: '#e91e63' }}>❤</Box> by Omar Bouhaddach & Chadi Belhadj 
                </Typography>
              </Box>
            </Box>
          </Container>

          {/* Keyframes for the floating animation */}
          <Box
            sx={{
              '@keyframes floatingBlob': {
                '0%': {
                  transform: 'translate(0, 0) rotate(0deg)'
                },
                '50%': {
                  transform: 'translate(20px, -10px) rotate(5deg)'
                },
                '100%': {
                  transform: 'translate(-10px, 15px) rotate(-5deg)'
                }
              },
              '@keyframes floatingParticle': {
                '0%': {
                  transform: 'translate(0, 0)'
                },
                '50%': {
                  transform: 'translate(30px, -20px)',
                  opacity: 0.8
                },
                '100%': {
                  transform: 'translate(-20px, 30px)',
                  opacity: 0.6
                }
              }
            }}
          />
        </Box>
      </Box>

      {/* Back to top button */}
      <Fab 
        color="primary" 
        aria-label="back to top"
        onClick={scrollToTop}
        sx={{ 
          position: 'fixed', 
          bottom: 20, 
          right: 20,
          boxShadow: 3,
          bgcolor: isDarkMode ? '#1976d2' : '#1976d2',
          '&:hover': {
            bgcolor: isDarkMode ? '#1565c0' : '#1565c0'
          },
          zIndex: 1000
        }}
      >
        <ArrowUpwardIcon />
      </Fab>

      {/* Dialog for technology details */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: isDarkMode ? '#1e1e1e' : '#fff',
            borderRadius: 4,
            backgroundImage: isDarkMode 
              ? 'radial-gradient(circle at 10% 20%, rgba(90, 92, 106, 0.05) 0%, rgba(32, 45, 58, 0.01) 81.3%)'
              : 'radial-gradient(circle at 10% 20%, rgba(230, 230, 250, 0.05) 0%, rgba(200, 220, 245, 0.02) 81.3%)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            overflow: 'hidden'
          }
        }}
      >
        {selectedTech && (
          <>
            <DialogTitle sx={{ 
              borderBottom: '1px solid',
              borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
              pb: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}>
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main',
                  width: 50,
                  height: 50
                }}
              >
                {selectedTech.icon}
              </Avatar>
              <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                {selectedTech.name}
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <IconButton onClick={handleCloseDialog} edge="end">
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ py: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 2, fontWeight: 'medium' }}>
                Description
              </Typography>
              <Typography variant="body1" paragraph>
                {selectedTech.description}
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2, fontWeight: 'medium' }}>
                Key Features
              </Typography>
              <List>
                {selectedTech.name === 'FastAPI' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="High performance - very high speed on par with NodeJS and Go" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Automatic API documentation with Swagger UI" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Built-in data validation with Pydantic" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'MongoDB' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Document-oriented storage with flexible schema" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="High-performance, high-availability, and easy scalability" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Rich queries, indexing, and real-time aggregation" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'React.js' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Component-based architecture for reusable UI elements" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Virtual DOM for optimized rendering performance" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Unidirectional data flow for predictable state management" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Material-UI' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Comprehensive collection of pre-built, customizable components" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Implements Google's Material Design principles" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Responsive design with mobile-first approach" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'TypeScript' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Static type-checking to catch errors during development" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Enhanced IDE support with better autocompletion" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Interfaces and type aliases for complex type definitions" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Framer Motion' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Declarative animations and transitions for React" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Gesture recognition for interactive UI elements" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Hardware-accelerated animations for smooth performance" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'TensorFlow' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="End-to-end platform for building and deploying ML models" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Flexible architecture for computation across various platforms" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="TensorFlow.js for browser-based ML models" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'PyTorch' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Dynamic computational graph for flexible model development" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Strong GPU acceleration support" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Pythonic implementation with clean, intuitive API" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Scikit-learn' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Comprehensive ML library with classification, regression, and clustering algorithms" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Built-in data preprocessing and model evaluation tools" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Seamless integration with NumPy and Pandas" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'NVIDIA CUDA' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Parallel computing platform for accelerating computation" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Drastically speeds up training of deep learning models" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Hardware-optimized for large-scale neural networks" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Ethereum Sepolia' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Public Ethereum testnet for developing and testing dApps" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Compatible with all Ethereum tools and protocols" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Reliable and actively maintained by the Ethereum community" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Web3.js' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="JavaScript library for interacting with the Ethereum blockchain" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Smart contract deployment and interaction" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Works with any Ethereum node or compatible blockchain" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'Solidity' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Object-oriented programming language for writing smart contracts" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Statically typed language with inheritance, libraries, and complex types" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Compiles to Ethereum Virtual Machine (EVM) bytecode" />
                    </ListItem>
                  </>
                )}
                {selectedTech.name === 'MetaMask' && (
                  <>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Crypto wallet and gateway to blockchain applications" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Secure key storage and digital signature generation" />
                    </ListItem>
                    <ListItem disablePadding>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Browser extension for easy access to Ethereum-based applications" />
                    </ListItem>
                  </>
                )}
              </List>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
              <Button onClick={handleCloseDialog} variant="outlined">
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* SignupDialog Component */}
      <SignupDialog 
        open={openSignupDialog} 
        onClose={() => setOpenSignupDialog(false)} 
        isDarkMode={isDarkMode}
      />
    </>
  );
};

export default LandingPage;