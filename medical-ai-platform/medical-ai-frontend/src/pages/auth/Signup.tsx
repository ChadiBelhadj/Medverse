import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  TextField,
  FormControlLabel,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
  Paper,
  Box,
  Grid,
  Typography,
  Link,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  useTheme,
  useMediaQuery,
  Divider,
} from '@mui/material';
import { 
  PersonAddOutlined, 
  Visibility, 
  VisibilityOff,
  Email as EmailIcon,
  Person as PersonIcon,
  MedicalServices as MedicalServicesIcon,
  Science as ScienceIcon,
  HealthAndSafety as HealthAndSafetyIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowBack as ArrowBackIcon,
  Badge as BadgeIcon,
  Pin as PinIcon,
  Key as KeyIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'doctor'; // Only doctor allowed
  identifier?: string; // INPE only
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  identifier?: string;
}

// Steps for the registration process
const steps = ['Personal Information', 'Create Password']; // Remove account type step

const Signup: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  
  // Control the stepper
  const [activeStep, setActiveStep] = useState(0);
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'doctor', // Only doctor
    identifier: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [signupError, setSignupError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    setErrors({ ...errors, [name]: undefined });
    setSignupError('');
  };

  const validateStep = (step: number) => {
    const newErrors: FormErrors = {};
    let isValid = true;

    if (step === 0) {
      if (!formData.firstName.trim()) {
        newErrors.firstName = 'First name is required';
        isValid = false;
      }
      if (!formData.lastName.trim()) {
        newErrors.lastName = 'Last name is required';
        isValid = false;
      }
      if (!formData.email) {
        newErrors.email = 'Email is required';
        isValid = false;
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email is invalid';
        isValid = false;
      }
      if (!formData.identifier) {
        newErrors.identifier = 'INPE Number is required';
        isValid = false;
      } else {
        if (!/^\d+$/.test(formData.identifier)) {
          newErrors.identifier = 'INPE must contain only numbers';
          isValid = false;
        } else if (formData.identifier.length < 5) {
          newErrors.identifier = 'INPE must be at least 5 digits';
          isValid = false;
        }
      }
    } else if (step === 1) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
        isValid = false;
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
        isValid = false;
      }
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
        isValid = false;
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
        isValid = false;
      }
    }
    setErrors(newErrors);
    return isValid;
  };

  const getIdentifierLabel = () => 'INPE Number';
  const getIdentifierErrorMessage = () => 'INPE Number is required';
  const getIdentifierIcon = () => <PinIcon color="action" />;

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(activeStep)) return;
    
    setLoading(true);
    setSignupError('');
    
    console.log('Attempting to register with data:', {
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role,
      identifier: formData.identifier
    });
    
    // DEVELOPMENT BYPASS: Use this flag to completely bypass backend
    const useMockRegistration = false; // Set this to false to test real backend connection
    
    if (process.env.NODE_ENV === 'development' && useMockRegistration) {
      // Simulate successful registration without backend
      console.log('Using mock registration (bypassing backend)');
      
      // Store data in localStorage
      localStorage.setItem('userRole', formData.role);
      localStorage.setItem('userIdentifier', formData.identifier ?? '');
      localStorage.setItem('userEmail', formData.email ?? '');
      
      // For development only: store password hash to validate on login
      const hashPassword = (pw: string) => btoa(pw);
      const passwordHash = hashPassword(formData.password);
      localStorage.setItem('dev_password_hash', passwordHash);
      
      // Debug stored values after signup
      console.log('Debug Signup Values (Mock):', {
        'Stored Email': formData.email,
        'Stored Role': formData.role,
        'Stored Password Hash': passwordHash,
        'Stored Identifier': formData.identifier
      });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setLoading(false);
      
      // Navigate to login page
      navigate('/login', { 
        state: { registration: true }
      });
      return;
    }
    
    try {
      // Send registration data to backend with a timeout
      console.log('Sending real API request to:', `${API_BASE_URL}/auth/register`);
      
      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        role: formData.role,
        identifier: formData.identifier // Send the role-specific identifier
      }, { 
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Registration response:', response);
      
      if (response.data && response.data.message && response.data.message.includes('success')) {
        // Store the user's role and identifier for login
        localStorage.setItem('userRole', formData.role);
        localStorage.setItem('userIdentifier', formData.identifier ?? '');
        localStorage.setItem('userEmail', formData.email ?? '');
        
        // For development only: store password hash to validate on login
        // THIS SHOULD NEVER BE DONE IN PRODUCTION
        if (process.env.NODE_ENV === 'development') {
          // Simple hash for dev purposes only
          const hashPassword = (pw: string) => btoa(pw);
          const passwordHash = hashPassword(formData.password);
          localStorage.setItem('dev_password_hash', passwordHash);
          
          // Debug stored values after signup
          console.log('Debug Signup Values:', {
            'Stored Email': formData.email,
            'Stored Role': formData.role,
            'Stored Password Hash': passwordHash,
            'Stored Identifier': formData.identifier
          });
        }
        
        // Navigate to login page with success message
        navigate('/login', { 
          state: { registration: true }
        });
      } else {
        console.error('Invalid response format:', response.data);
        throw new Error('Unexpected response from server');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
        
        if (error.response.data && error.response.data.detail) {
          setSignupError(error.response.data.detail);
        } else if (error.response.data && typeof error.response.data === 'string') {
          setSignupError(error.response.data);
        } else if (typeof error.response.data === 'object') {
          setSignupError(JSON.stringify(error.response.data));
        } else {
          setSignupError(`Server error: ${error.response.status}`);
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        setSignupError('No response from server. Please check if the backend is running.');
        
        // For easier testing, fall back to mock registration
        if (process.env.NODE_ENV === 'development') {
          console.log('Backend connection failed. Falling back to mock registration...');
          
          // Store data in localStorage
          localStorage.setItem('userRole', formData.role);
          localStorage.setItem('userIdentifier', formData.identifier ?? '');
          localStorage.setItem('userEmail', formData.email ?? '');
          
          // For development only: store password hash to validate on login
          const hashPassword = (pw: string) => btoa(pw);
          const passwordHash = hashPassword(formData.password);
          localStorage.setItem('dev_password_hash', passwordHash);
          
          // Debug stored values after signup
          console.log('Debug Signup Values (Mock Fallback):', {
            'Stored Email': formData.email,
            'Stored Role': formData.role,
            'Stored Password Hash': passwordHash,
            'Stored Identifier': formData.identifier
          });
          
          // Navigate to login page
          navigate('/login', { 
            state: { registration: true }
          });
          return;
        }
      } else if (error.message) {
        // Something happened in setting up the request that triggered an Error
        setSignupError(error.message);
      } else {
        setSignupError('An error occurred during registration. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Render different form steps based on active step
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  autoComplete="given-name"
                  name="firstName"
                  required
                  fullWidth
                  id="firstName"
                  label="First Name"
                  autoFocus
                  value={formData.firstName}
                  onChange={handleChange}
                  error={!!errors.firstName}
                  helperText={errors.firstName}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  autoComplete="family-name"
                  value={formData.lastName}
                  onChange={handleChange}
                  error={!!errors.lastName}
                  helperText={errors.lastName}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="identifier"
                  label={getIdentifierLabel()}
                  name="identifier"
                  autoComplete="off"
                  value={formData.identifier}
                  onChange={handleChange}
                  error={!!errors.identifier}
                  helperText={errors.identifier}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        {getIdentifierIcon()}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        );
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Create Password
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password || "Password must be at least 6 characters long"}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle confirm password visibility"
                          onClick={handleClickShowConfirmPassword}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <Grid container component="main" sx={{ height: '100vh' }}>
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: 'url(https://source.unsplash.com/random?medical,technology)',
          backgroundRepeat: 'no-repeat',
          backgroundColor: t => t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.grey[900],
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box sx={{ maxWidth: '80%', textAlign: 'center', color: 'white' }}>
            <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
              Join Medical AI Platform
            </Typography>
            <Typography variant="h5" sx={{ mb: 4 }}>
              Create your account to get started
            </Typography>
            <Typography variant="body1" sx={{ maxWidth: 700, mx: 'auto' }}>
              Access the latest in medical AI technology, seamlessly connect with healthcare providers, 
              and take control of your health data in a secure, HIPAA-compliant environment.
            </Typography>
          </Box>
        </Box>
      </Grid>
      <Grid 
        item 
        xs={12} 
        sm={8} 
        md={5} 
        component={Paper} 
        elevation={6} 
        square
        sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center',
          p: 4
        }}
      >
        <Box
          sx={{
            my: 4,
            mx: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: 500,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: 'secondary.main', width: 56, height: 56 }}>
            <PersonAddOutlined sx={{ fontSize: 30 }} />
          </Avatar>
          <Typography component="h1" variant="h4" sx={{ mt: 2, fontWeight: 'bold' }}>
            Sign up
          </Typography>
          
          <Stepper activeStep={activeStep} sx={{ width: '100%', my: 4 }} alternativeLabel={!isMobile}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{!isMobile && label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {signupError && (
            <Alert severity="error" sx={{ mt: 2, mb: 2, width: '100%' }}>
              {signupError}
            </Alert>
          )}
          
          <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
            {getStepContent(activeStep)}
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                startIcon={<ArrowBackIcon />}
                sx={{ mr: 1 }}
              >
                Back
              </Button>
              <Box>
                {activeStep === steps.length - 1 ? (
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSubmit}
                    disabled={loading}
                    size="large"
                    endIcon={!loading && <ArrowForwardIcon />}
                    sx={{ py: 1.5, minWidth: 120 }}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Register'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    endIcon={<ArrowForwardIcon />}
                    size="large"
                    sx={{ py: 1.5 }}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
            
            <Divider sx={{ my: 4 }} />
            
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body1">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" variant="body1" fontWeight="bold">
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 5 }}>
          {'© '}
          {new Date().getFullYear()}
          {' Medical AI Platform. All rights reserved.'}
        </Typography>
      </Grid>
    </Grid>
  );
};

export default Signup; 