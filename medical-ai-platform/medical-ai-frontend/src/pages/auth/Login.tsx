import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Avatar,
  Button,
  TextField,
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
  Divider,
  useTheme,
  useMediaQuery,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { 
  LockOutlined, 
  Visibility, 
  VisibilityOff, 
  Email as EmailIcon,
  ArrowForward as ArrowForwardIcon,
  MedicalServices as MedicalServicesIcon,
  Science as ScienceIcon,
  HealthAndSafety as HealthAndSafetyIcon,
  AccountBalanceWallet as WalletIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { useAuth } from '../../contexts/AuthContext';
import { ethers } from 'ethers';

const Login: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const { login } = useAuth();
  
  // Add state for role selection
  const [selectedRole, setSelectedRole] = useState<string>(localStorage.getItem('userRole') || 'patient');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // MetaMask related states
  const [isMetaMaskEnabled, setIsMetaMaskEnabled] = useState<boolean>(false);
  const [account, setAccount] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [loginMethod, setLoginMethod] = useState<'traditional' | 'metamask'>('traditional');

  // Check if MetaMask is available
  useEffect(() => {
    const checkMetaMask = async () => {
      if (window.ethereum) {
        setIsMetaMaskEnabled(true);
        
        // Check if already connected
        try {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setAccount(accounts[0]);
          }
        } catch (error) {
          console.error("Error checking MetaMask connection:", error);
        }
      } else {
        setIsMetaMaskEnabled(false);
      }
    };
    
    checkMetaMask();
  }, []);

  // Check for success message from registration
  useEffect(() => {
    const registration = location.state?.registration;
    if (registration) {
      setSuccessMessage('Registration successful! Please log in with your new credentials.');
      setSelectedRole(localStorage.getItem('userRole') || 'patient');
      
      // Pre-fill the email if available
      const storedEmail = localStorage.getItem('userEmail');
      if (storedEmail) {
        setFormData(prev => ({
          ...prev,
          email: storedEmail,
          password: '' // Clear password field for security
        }));
      }
    }
  }, [location]);

  // Reset form when role changes
  useEffect(() => {
    setFormData({
      email: '',
      password: '',
    });
    setErrors({});
    setLoginError('');
    localStorage.setItem('userRole', selectedRole);
  }, [selectedRole]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    setErrors({ ...errors, [name]: undefined });
    setLoginError('');
  };

  const handleRoleChange = (
    event: React.MouseEvent<HTMLElement>,
    newRole: string,
  ) => {
    if (newRole !== null) {
      setSelectedRole(newRole);
    }
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    let isValid = true;

    if (!formData.email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const getTestCredentials = () => {
    switch (selectedRole) {
      case 'doctor':
        return {
          email: 'test-doctor@example.com',
          password: 'testpassword'
        };
      case 'patient':
        return {
          email: 'test-patient@example.com',
          password: 'testpassword'
        };
      case 'researcher':
        return {
          email: 'test-researcher@example.com',
          password: 'testpassword'
        };
      default:
        return {
          email: '',
          password: ''
        };
    }
  };

  const connectMetaMask = async () => {
    if (!window.ethereum) {
      setLoginError('MetaMask is not installed. Please install it to continue.');
      return;
    }
    
    setIsConnecting(true);
    setLoginError('');
    
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }
      
      setAccount(accounts[0]);
      
      // Sign a message to prove ownership of the account
      const signer = provider.getSigner();
      const message = `Sign this message to authenticate to Medical AI Platform as ${selectedRole}`;
      const signature = await signer.signMessage(message);
      
      // Now authenticate with backend
      await authenticateWithMetaMask(accounts[0], signature, message);
    } catch (error: any) {
      console.error('MetaMask connection error:', error);
      if (error.code === 4001) {
        // User rejected the request
        setLoginError('You rejected the connection request. Please approve to login.');
      } else {
        setLoginError('Error connecting to MetaMask: ' + (error.message || 'Unknown error'));
      }
    } finally {
      setIsConnecting(false);
    }
  };
  
  const authenticateWithMetaMask = async (address: string, signature: string, message: string) => {
    setLoading(true);
    
    try {
      // Call backend API to verify signature and authenticate
      const response = await axios.post(`${API_BASE_URL}/auth/login/metamask`, {
        address,
        signature,
        message,
        role: selectedRole
      });
      
      if (response.data && response.data.access_token) {
        // Store auth data in localStorage
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('userId', response.data.user_id);
        localStorage.setItem('userRole', response.data.role);
        localStorage.setItem('ethAddress', address);
        
        // Mock user data for development purposes
        const mockUser = {
          id: response.data.user_id || '12345',
          firstName: 'MetaMask',
          lastName: 'User',
          email: `${address.substring(0, 8)}...`,
          role: selectedRole,
          ethAddress: address
        };
        
        localStorage.setItem('user', JSON.stringify(mockUser));
        
        // Call the login function from AuthContext to update the state
        await login(address, 'metamask-auth');
        
        // Navigate based on role
        navigateBasedOnRole(selectedRole);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('MetaMask authentication error:', error);
      
      // For development purposes, proceed with mock auth
      if (process.env.NODE_ENV === 'development') {
        // Create a mock user
        const mockUser = {
          id: Math.random().toString(36).substring(2, 15),
          firstName: 'MetaMask',
          lastName: 'User',
          email: `${address.substring(0, 8)}...`,
          role: selectedRole,
          ethAddress: address
        };
        
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('ethAddress', address);
        localStorage.setItem('userRole', selectedRole);
        
        // Call the login function from AuthContext to update the state
        await login(address, 'metamask-auth');
        
        // Navigate based on role
        navigateBasedOnRole(selectedRole);
      } else {
        setLoginError('Authentication with MetaMask failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setLoginError('');
    setSuccessMessage('');
    
    try {
      console.log('Attempting to login with:', { email: formData.email, role: selectedRole });
      
      // For development: enable mock login to bypass backend issues
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Using mock login');
        
        // Use the test credentials check for quick testing
        if (
          (selectedRole === 'patient' && formData.email === 'test-patient@example.com' && formData.password === 'testpassword') ||
          (selectedRole === 'doctor' && formData.email === 'test-doctor@example.com' && formData.password === 'testpassword') ||
          (selectedRole === 'researcher' && formData.email === 'test-researcher@example.com' && formData.password === 'testpassword')
        ) {
          // Use context login
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(selectedRole);
          return;
        }
        
        // Check if this is a registered user using stored credentials
        const storedEmail = localStorage.getItem('userEmail');
        const storedPasswordHash = localStorage.getItem('dev_password_hash');
        const storedRole = localStorage.getItem('userRole');
        
        // Simple hash for dev purposes only - must match the one in Signup.tsx
        const hashPassword = (pw: string) => btoa(pw);
        const passwordHash = hashPassword(formData.password);
        
        // Debug stored values
        console.log('Debug Login Attempt:', {
          'Entered Email': formData.email,
          'Stored Email': storedEmail,
          'Email Match': formData.email === storedEmail,
          'Entered Role': selectedRole,
          'Stored Role': storedRole,
          'Role Match': selectedRole === storedRole,
          'Entered Password Hash': passwordHash,
          'Stored Password Hash': storedPasswordHash,
          'Password Match': passwordHash === storedPasswordHash
        });
        
        // Only proceed if email, password hash and role all match
        if (formData.email === storedEmail && 
            passwordHash === storedPasswordHash && 
            selectedRole === storedRole) {
          console.log('Development mode: Successful login with registered credentials');
          
          // Use context login
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(selectedRole);
          return;
        }
      }
      
      // First try to authenticate with the backend API
      const response = await axios.post(`${API_BASE_URL}/auth/login`, 
        new URLSearchParams({
          username: `${formData.email}:${selectedRole}`,
          password: formData.password,
          role: selectedRole
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          timeout: 10000 // 10 second timeout
        }
      );
      
      console.log('Login response:', response);
      
      if (response.data && response.data.access_token) {
        // Store auth data in localStorage
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('userId', response.data.user_id);
        localStorage.setItem('userRole', response.data.role);
        
        // Get user details to store in AuthContext
        try {
          const userResponse = await axios.get(`${API_BASE_URL}/users/${response.data.user_id}`, {
            headers: {
              'Authorization': `Bearer ${response.data.access_token}`
            },
            timeout: 5000 // 5 second timeout
          });
          
          const userData = userResponse.data;
          const nameParts = userData.name ? userData.name.split(' ') : ['User', ''];
          
          const user = {
            id: response.data.user_id,
            firstName: nameParts[0] || 'User',
            lastName: nameParts.slice(1).join(' ') || '',
            email: userData.email || '',
            role: response.data.role,
            profilePic: userData.profile_picture || ''
          };
          
          localStorage.setItem('user', JSON.stringify(user));
          
          // Call the login function from AuthContext to update the state
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(response.data.role);
        } catch (userError) {
          console.error('Error fetching user details:', userError);
          
          // Even if user details fetching fails, we can still proceed with basic info
          const user = {
            id: response.data.user_id,
            firstName: 'User',
            lastName: '',
            email: formData.email,
            role: response.data.role
          };
          
          localStorage.setItem('user', JSON.stringify(user));
          
          // Call the login function from AuthContext to update the state
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(response.data.role);
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // For development: allow login even with errors
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Checking credentials even with API error');
        
        if (
          (selectedRole === 'patient' && formData.email === 'test-patient@example.com' && formData.password === 'testpassword') ||
          (selectedRole === 'doctor' && formData.email === 'test-doctor@example.com' && formData.password === 'testpassword') ||
          (selectedRole === 'researcher' && formData.email === 'test-researcher@example.com' && formData.password === 'testpassword')
        ) {
          // Use context login
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(selectedRole);
          return;
        }
        
        // Check if this is a registered user using stored credentials
        const storedEmail = localStorage.getItem('userEmail');
        const storedPasswordHash = localStorage.getItem('dev_password_hash');
        const storedRole = localStorage.getItem('userRole');
        
        // Simple hash for dev purposes only - must match the one in Signup.tsx
        const hashPassword = (pw: string) => btoa(pw);
        const passwordHash = hashPassword(formData.password);
        
        // Debug stored values
        console.log('Debug Login Attempt:', {
          'Entered Email': formData.email,
          'Stored Email': storedEmail,
          'Email Match': formData.email === storedEmail,
          'Entered Role': selectedRole,
          'Stored Role': storedRole,
          'Role Match': selectedRole === storedRole,
          'Entered Password Hash': passwordHash,
          'Stored Password Hash': storedPasswordHash,
          'Password Match': passwordHash === storedPasswordHash
        });
        
        // Only proceed if email, password hash and role all match
        if (formData.email === storedEmail && 
            passwordHash === storedPasswordHash && 
            selectedRole === storedRole) {
          console.log('Development mode: Successful login with registered credentials (fallback)');
          
          // Use context login
          await login(formData.email, formData.password);
          
          // Navigate based on role
          navigateBasedOnRole(selectedRole);
          return;
        } else {
          // Provide a more specific error message
          if (formData.email === storedEmail && selectedRole !== storedRole) {
            setLoginError(`Please select the correct role: ${storedRole}`);
          } else if (formData.email === storedEmail && selectedRole === storedRole) {
            setLoginError('Password is incorrect. Please try again.');
          } else if (formData.email !== storedEmail && storedEmail) {
            setLoginError('Invalid credentials. No matching registered account found.');
          } else {
            setLoginError('Invalid credentials. No matching registered account found.');
          }
        }
      } else if (error.response && error.response.status === 401) {
        setLoginError('Invalid credentials. Please try again.');
      } else if (error.response) {
        setLoginError(`Server error: ${error.response.status}`);
      } else if (error.request) {
        setLoginError('No response from server. Please check your connection and try again.');
      } else {
        setLoginError('An error occurred during login. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const navigateBasedOnRole = (role: string) => {
    switch (role) {
      case 'doctor':
        navigate('/doctor');
        break;
      case 'patient':
        navigate('/patient');
        break;
      case 'researcher':
        navigate('/researcher');
        break;
      default:
        navigate('/patient');
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Grid container component="main" sx={{ height: '100vh' }}>
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: 'url(https://source.unsplash.com/random?healthcare,medical,doctor)',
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
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box sx={{ maxWidth: '80%', textAlign: 'center', color: 'white', mb: 8 }}>
            <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
              Medical AI Platform
            </Typography>
            <Typography variant="h5" sx={{ mb: 4 }}>
              Enhancing healthcare through artificial intelligence
            </Typography>
            
            <Grid container spacing={3} sx={{ mt: 4, maxWidth: 900, mx: 'auto' }}>
              <Grid item xs={12} md={4}>
                <Card sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: '100%' }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                    <MedicalServicesIcon sx={{ fontSize: 50, mb: 2, color: theme.palette.primary.light }} />
                    <Typography variant="h6" gutterBottom>
                      For Doctors
                    </Typography>
                    <Typography variant="body2" align="center">
                      Access AI-powered diagnostics and patient management
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: '100%' }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                    <HealthAndSafetyIcon sx={{ fontSize: 50, mb: 2, color: theme.palette.success.light }} />
                    <Typography variant="h6" gutterBottom>
                      For Patients
                    </Typography>
                    <Typography variant="body2" align="center">
                      Manage your health data and communicate with healthcare providers
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: '100%' }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                    <ScienceIcon sx={{ fontSize: 50, mb: 2, color: theme.palette.secondary.light }} />
                    <Typography variant="h6" gutterBottom>
                      For Researchers
                    </Typography>
                    <Typography variant="body2" align="center">
                      Advanced analytics and data visualization for medical research
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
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
            my: 8,
            mx: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: 400,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 56, height: 56 }}>
            <LockOutlined sx={{ fontSize: 30 }} />
          </Avatar>
          <Typography component="h1" variant="h4" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
            Sign in
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Access your medical AI platform account
          </Typography>
          
          {/* Role selection toggle buttons */}
          <Box sx={{ mb: 3, width: '100%' }}>
            <ToggleButtonGroup
              color="primary"
              value={selectedRole}
              exclusive
              onChange={handleRoleChange}
              aria-label="User Role"
              fullWidth
              sx={{ mb: 2 }}
            >
              <ToggleButton value="patient" aria-label="patient" sx={{ py: 1.5 }}>
                <HealthAndSafetyIcon sx={{ mr: 1 }} />
                Patient
              </ToggleButton>
              <ToggleButton value="doctor" aria-label="doctor" sx={{ py: 1.5 }}>
                <MedicalServicesIcon sx={{ mr: 1 }} />
                Doctor
              </ToggleButton>
              <ToggleButton value="researcher" aria-label="researcher" sx={{ py: 1.5 }}>
                <ScienceIcon sx={{ mr: 1 }} />
                Researcher
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          
          {/* Login method toggle */}
          <Box sx={{ mb: 3, width: '100%' }}>
            <ToggleButtonGroup
              color="primary"
              value={loginMethod}
              exclusive
              onChange={(e, value) => value && setLoginMethod(value)}
              aria-label="Login Method"
              fullWidth
            >
              <ToggleButton value="traditional" aria-label="Email & Password" sx={{ py: 1.5 }}>
                <EmailIcon sx={{ mr: 1 }} />
                Email Login
              </ToggleButton>
              <ToggleButton 
                value="metamask" 
                aria-label="MetaMask" 
                sx={{ py: 1.5 }}
                disabled={!isMetaMaskEnabled}
              >
                <WalletIcon sx={{ mr: 1 }} />
                MetaMask
              </ToggleButton>
            </ToggleButtonGroup>
            
            {!isMetaMaskEnabled && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                MetaMask not detected. Please install the extension to use this feature.
              </Typography>
            )}
          </Box>
          
          {successMessage && (
            <Alert severity="success" sx={{ mt: 2, mb: 2, width: '100%' }}>
              {successMessage}
            </Alert>
          )}
          
          {loginError && (
            <Alert severity="error" sx={{ mt: 2, mb: 2, width: '100%' }}>
              {loginError}
            </Alert>
          )}
          
          {loginMethod === 'traditional' ? (
            <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                autoFocus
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
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                error={!!errors.password}
                helperText={errors.password}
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
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ 
                  mt: 3, 
                  mb: 2, 
                  py: 1.5,
                  fontSize: '1rem',
                  position: 'relative',
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ position: 'absolute' }} />
                ) : (
                  <>
                    Sign In
                    <ArrowForwardIcon sx={{ ml: 1 }} />
                  </>
                )}
              </Button>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                <Link href="#" variant="body2">
                  Forgot password?
                </Link>
                {selectedRole === 'doctor' && (
                  <Link component={RouterLink} to="/signup" variant="body2">
                    {"Don't have an account? Sign Up"}
                  </Link>
                )}
              </Box>
            </Box>
          ) : (
            <Box sx={{ mt: 1, width: '100%', textAlign: 'center' }}>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Connect your MetaMask wallet to sign in securely using blockchain authentication
              </Typography>
              
              {account ? (
                <Box sx={{ mb: 3, p: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Connected Wallet:
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'monospace', 
                      bgcolor: 'rgba(0,0,0,0.04)', 
                      p: 1, 
                      borderRadius: 1 
                    }}
                  >
                    {account}
                  </Typography>
                </Box>
              ) : null}
              
              <Button
                fullWidth
                variant="contained"
                color={account ? "success" : "primary"}
                size="large"
                startIcon={<WalletIcon />}
                onClick={connectMetaMask}
                disabled={isConnecting || loading}
                sx={{ 
                  py: 1.5,
                  fontSize: '1rem',
                  position: 'relative',
                  mb: 3
                }}
              >
                {isConnecting || loading ? (
                  <CircularProgress size={24} sx={{ position: 'absolute' }} />
                ) : account ? (
                  'Authenticate with MetaMask'
                ) : (
                  'Connect MetaMask'
                )}
              </Button>
              
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                You'll be asked to sign a message to verify wallet ownership.
                Your account will be securely linked to your Ethereum address.
              </Typography>
            </Box>
          )}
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

// Add MetaMask type declarations
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (request: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}

export default Login; 