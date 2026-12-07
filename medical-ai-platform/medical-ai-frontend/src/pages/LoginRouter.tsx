import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import { useThemeContext } from '../App';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonIcon from '@mui/icons-material/Person';
import ScienceIcon from '@mui/icons-material/Science';
import LockIcon from '@mui/icons-material/Lock';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';

// Empty export to ensure this is treated as a module
export {};

const LoginRouter: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useThemeContext();

  const handleRoleSelect = (role: string) => {
    switch (role) {
      case 'doctor':
        // Doctors use MetaMask authentication
        navigate('/login/doctor');
        break;
      case 'patient':
        // Patients now use MetaMask authentication too
        navigate('/login/patient');
        break;
      case 'researcher':
        // Researchers use email/password authentication
        navigate('/login/standard', { state: { role } });
        break;
      default:
        navigate('/login/standard');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 8, position: 'relative' }}>
      <Box
        sx={{
          position: 'absolute',
          top: { xs: 16, sm: 24 },
          left: { xs: 16, sm: 24 },
          zIndex: 1,
        }}
      >
        <Tooltip title="Return to Home" placement="right">
          <IconButton
            onClick={() => navigate('/')}
            sx={{
              bgcolor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)',
              '&:hover': {
                bgcolor: isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.08)',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.3s ease',
              width: 48,
              height: 48,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            <HomeIcon sx={{ 
              color: isDarkMode ? 'white' : 'primary.main',
              fontSize: 28 
            }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          top: { xs: 16, sm: 24 },
          right: { xs: 16, sm: 24 },
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{
            display: { xs: 'none', sm: 'block' },
            mr: 1
          }}
        >
          Don't have an account?
        </Typography>
        <Button 
          variant="contained"
          size="small"
          onClick={() => navigate('/')}
          sx={{
            bgcolor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'primary.main',
            color: isDarkMode ? 'white' : 'white',
            '&:hover': {
              bgcolor: isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'primary.dark',
              transform: 'scale(1.05)',
            },
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderRadius: 2,
            px: 2,
          }}
        >
          Register
        </Button>
      </Box>

      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Avatar 
          sx={{ 
            mx: 'auto', 
            bgcolor: 'primary.main',
            width: 80,
            height: 80,
            mb: 2,
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
          }}
        >
          <LockIcon sx={{ fontSize: 45 }} />
        </Avatar>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Sign In
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          Please select your role to sign in with the appropriate method. Different roles have different authentication methods for security purposes.
        </Typography>
      </Box>
      
      <Grid container spacing={4} justifyContent="center">
        <Grid item xs={12} sm={6} md={4}>
          <Card 
            onClick={() => handleRoleSelect('doctor')}
            sx={{ 
              cursor: 'pointer', 
              height: '100%',
              borderRadius: 3,
              boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 12px 30px rgba(63, 81, 181, 0.2)',
              },
              bgcolor: isDarkMode ? '#2a2a2a' : '#fff',
              border: '1px solid',
              borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  mx: 'auto', 
                  bgcolor: '#3f51b5', 
                  width: 70, 
                  height: 70,
                  mb: 2,
                  boxShadow: '0 4px 10px rgba(63, 81, 181, 0.3)'
                }}
              >
                <MedicalServicesIcon sx={{ fontSize: 35 }} />
              </Avatar>
              <Typography gutterBottom variant="h5" component="div" fontWeight="bold">
                Doctor
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Sign in with your MetaMask wallet. Secure and convenient authentication for medical professionals.
              </Typography>
              <Button 
                variant="contained" 
                fullWidth
                sx={{ 
                  bgcolor: '#3f51b5',
                  '&:hover': { bgcolor: '#303f9f' },
                  py: 1
                }}
              >
                Sign in as Doctor
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Card 
            onClick={() => handleRoleSelect('patient')}
            sx={{ 
              cursor: 'pointer', 
              height: '100%',
              borderRadius: 3,
              boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 12px 30px rgba(233, 30, 99, 0.2)',
              },
              bgcolor: isDarkMode ? '#2a2a2a' : '#fff',
              border: '1px solid',
              borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  mx: 'auto', 
                  bgcolor: '#e91e63', 
                  width: 70, 
                  height: 70,
                  mb: 2,
                  boxShadow: '0 4px 10px rgba(233, 30, 99, 0.3)'
                }}
              >
                <PersonIcon sx={{ fontSize: 35 }} />
              </Avatar>
              <Typography gutterBottom variant="h5" component="div" fontWeight="bold">
                Patient
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Access your medical records and connect with healthcare providers using your email and password.
              </Typography>
              <Button 
                variant="contained" 
                fullWidth
                sx={{ 
                  bgcolor: '#e91e63',
                  '&:hover': { bgcolor: '#c2185b' },
                  py: 1
                }}
              >
                Sign in as Patient
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Card 
            onClick={() => handleRoleSelect('researcher')}
            sx={{ 
              cursor: 'pointer', 
              height: '100%',
              borderRadius: 3,
              boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 12px 30px rgba(156, 39, 176, 0.2)',
              },
              bgcolor: isDarkMode ? '#2a2a2a' : '#fff',
              border: '1px solid',
              borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  mx: 'auto', 
                  bgcolor: '#9c27b0', 
                  width: 70, 
                  height: 70,
                  mb: 2,
                  boxShadow: '0 4px 10px rgba(156, 39, 176, 0.3)'
                }}
              >
                <ScienceIcon sx={{ fontSize: 35 }} />
              </Avatar>
              <Typography gutterBottom variant="h5" component="div" fontWeight="bold">
                Researcher
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Access anonymized medical data for research purposes. Sign in with your institutional credentials.
              </Typography>
              <Button 
                variant="contained" 
                fullWidth
                sx={{ 
                  bgcolor: '#9c27b0',
                  '&:hover': { bgcolor: '#7b1fa2' },
                  py: 1
                }}
              >
                Sign in as Researcher
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      
    </Container>
  );
};

export default LoginRouter; 