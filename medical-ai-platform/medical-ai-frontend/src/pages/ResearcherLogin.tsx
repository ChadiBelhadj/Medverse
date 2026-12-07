import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  Container,
  Typography,
  Paper,
  Avatar,
  CircularProgress,
  Alert,
  Divider,
  Link,
  Grid,
  useTheme,
  alpha,
  TextField,
  IconButton,
  InputAdornment,
} from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useThemeContext } from '../App';
import { setAuthToken, setUserRole, setUserId, getAuthToken, getUserRole, getUserId, setupAxiosInterceptors } from '../utils/auth';
import { API_BASE_URL, AUTH_SETTINGS, REDIRECT_PATHS } from '../config';
import { useAuth } from '../contexts/AuthContext';

const ResearcherLogin: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { isDarkMode } = useThemeContext();
  const { user, login } = useAuth(); // Get auth context
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Test credentials
  const TEST_EMAIL = "PFE-CHERCHEUR@edu.ac.ma";
  const TEST_PASSWORD = "Pfe@2025@Cycle";

  useEffect(() => {
    // Configure Axios interceptors
    setupAxiosInterceptors();
    
    // Check if we already have an auth token
    const token = getAuthToken();
    const role = getUserRole();
    
    console.log("Initial auth check:", { 
      hasToken: !!token, 
      role, 
      isAlreadyAuthenticated: !!token && role === 'researcher' 
    });
    
    // If already authenticated as researcher, redirect to dashboard
    if (token && role === 'researcher') {
      console.log("Already authenticated as researcher, redirecting...");
      navigate('/researcher');
      return;
    }
  }, [navigate]);

  // Log when user state changes
  useEffect(() => {
    if (user) {
      console.log("Auth context user updated:", user);
    }
  }, [user]);

  const addDebugInfo = (info: string) => {
    setDebugInfo(prev => `${prev}\n${new Date().toLocaleTimeString()}: ${info}`);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    addDebugInfo(`Tentative de connexion avec email: ${email}`);
    
    try {
      // Check if using test credentials
      if (email === TEST_EMAIL && password === TEST_PASSWORD) {
        addDebugInfo("Informations d'identification de test détectées. Simulation de connexion réussie.");
        
        // Clear localStorage
        localStorage.clear();
        addDebugInfo("LocalStorage effacé");
        
        // Mock successful login without API call
        const mockToken = "researcher_test_token_" + Date.now();
        const mockUserId = "researcher_" + Date.now();
        const role = "researcher";
        
        // Create researcher user object
        const researcherUser = {
          id: mockUserId,
          role: role,
          firstName: "PFE",
          lastName: "Chercheur",
          email: TEST_EMAIL,
          profilePic: '/avatars/researcher.jpg',
          institution: "Université Mohamed Premier",
          department: "Informatique",
          specialization: "Intelligence Artificielle"
        };
        
        // Store auth info in localStorage
        localStorage.setItem(AUTH_SETTINGS.tokenKey, mockToken);
        localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
        localStorage.setItem(AUTH_SETTINGS.userIdKey, mockUserId);
        localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(researcherUser));
        
        // Update Axios header for future requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`;
        
        setSuccessMessage('Connexion réussie! Redirection vers le tableau de bord...');
        addDebugInfo("Connexion réussie!");
        
        // Redirect to researcher dashboard
        setTimeout(() => {
          window.location.href = REDIRECT_PATHS.researcher || '/researcher';
        }, 2000);
        
        return;
      }
      
      // Actual API call for non-test credentials would go here
      addDebugInfo("Tentative d'authentification via l'API...");
      
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/researcher/login`, {
          email,
          password
        });
        
        console.log('Login response:', response.data);
        addDebugInfo(`Réponse de l'API: ${JSON.stringify(response.data)}`);
        
        if (response.data && response.data.access_token) {
          // Store authentication data
          const token = response.data.access_token;
          const userId = response.data.user_id;
          const role = 'researcher';
          
          // Clear previous data
          localStorage.clear();
          
          // Store auth details in localStorage
          localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
          localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
          localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
          localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify({
            id: userId,
            role: role,
            firstName: response.data.first_name || 'Researcher',
            lastName: response.data.last_name || '',
            email: email,
            profilePic: response.data.profile_pic || '/avatars/researcher.jpg',
            institution: response.data.institution || '',
            department: response.data.department || '',
            specialization: response.data.specialization || ''
          }));
          
          // Update Axios header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          setSuccessMessage('Connexion réussie! Redirection vers le tableau de bord...');
          addDebugInfo("Connexion réussie!");
          
          // Redirect to researcher dashboard
          setTimeout(() => {
            navigate(REDIRECT_PATHS.researcher || '/researcher');
          }, 2000);
        } else {
          throw new Error("La réponse du serveur ne contient pas les données d'authentification attendues");
        }
      } catch (apiError: any) {
        console.error('Error during API login:', apiError);
        
        let errorMessage = 'Erreur d\'authentification: ';
        
        if (apiError.response) {
          errorMessage += apiError.response.data?.detail || apiError.response.statusText || 'Erreur serveur';
          addDebugInfo(`Erreur API: ${JSON.stringify(apiError.response.data || {})}`);
        } else if (apiError.request) {
          errorMessage += "Pas de réponse du serveur";
          addDebugInfo("Pas de réponse du serveur");
        } else {
          errorMessage += apiError.message || 'Erreur inconnue';
          addDebugInfo(`Erreur: ${apiError.message || 'Erreur inconnue'}`);
        }
        
        throw new Error(errorMessage);
      }
      
    } catch (error: any) {
      console.error('Authentication error:', error);
      setError(`${error.message || 'Une erreur s\'est produite lors de la connexion'}`);
      addDebugInfo(`Erreur finale: ${error.message || 'Erreur inconnue'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Grid container component="main" sx={{ height: '100vh', overflow: 'auto' }}>
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: 'url(https://source.unsplash.com/random?research,science,medical)',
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
              Researcher Login Portal
            </Typography>
            <Typography variant="h5" sx={{ mb: 4 }}>
              Access the Medical AI Platform for research purposes
            </Typography>
            <Typography variant="body1" sx={{ maxWidth: 700, mx: 'auto' }}>
              Our platform provides secure access to anonymized medical data for approved research projects.
              Sign in with your academic credentials to explore and analyze data for advancing medical research.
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
            my: 8,
            mx: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: 500,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <Avatar 
            sx={{ 
              m: 1, 
              bgcolor: 'secondary.main', 
              width: 70, 
              height: 70,
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)'  
            }}
          >
            <ScienceIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography component="h1" variant="h4" sx={{ mt: 2, fontWeight: 'bold' }}>
            Researcher Sign In
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4, textAlign: 'center' }}>
            Use your academic email and password to access the research portal
          </Typography>
        
          {error && (
            <Alert severity="error" sx={{ mb: 3, width: '100%' }}>
              {error}
            </Alert>
          )}
          
          {successMessage && (
            <Alert severity="success" sx={{ mb: 3, width: '100%' }}>
              {successMessage}
            </Alert>
          )}
          
          <Box component="form" onSubmit={handleLogin} sx={{ mt: 1, width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Academic Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={!!error}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!error}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={togglePasswordVisibility}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{ 
                mt: 3, 
                mb: 2,
                py: 1.5,
                borderRadius: 2,
                fontWeight: 'bold',
                bgcolor: theme.palette.secondary.main,
                '&:hover': {
                  bgcolor: theme.palette.secondary.dark,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                }
              }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>
            
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Link href="#" variant="body2">
                Forgot password?
              </Link>
            </Box>
            
            <Divider sx={{ my: 4 }} />
            
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Don't have a researcher account?
              </Typography>
              <Button 
                variant="outlined" 
                component={RouterLink}
                to="/researcher/register"
                sx={{ mx: 1, borderRadius: 2 }}
              >
                Register
              </Button>
              <Button 
                variant="text" 
                component={RouterLink}
                to="/login"
                sx={{ mx: 1 }}
              >
                Other User Types
              </Button>
            </Box>
            
            {/* Test credentials info - would be removed in production */}
            <Alert severity="info" sx={{ mt: 4 }}>
              <Typography variant="subtitle2">Test Credentials:</Typography>
              <Typography variant="body2">Email: {TEST_EMAIL}</Typography>
              <Typography variant="body2">Password: {TEST_PASSWORD}</Typography>
            </Alert>
            
            {/* Debug info section */}
            {debugInfo && (
              <Box sx={{ mt: 4, p: 2, bgcolor: alpha(theme.palette.background.paper, 0.7), borderRadius: 2, maxHeight: 200, overflow: 'auto' }}>
                <Typography variant="caption" component="pre" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '10px' }}>
                  {debugInfo}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 5 }}>
          © {new Date().getFullYear()} Medical AI Platform. All rights reserved.
        </Typography>
      </Grid>
    </Grid>
  );
};

export default ResearcherLogin;

// Make sure the file is treated as a module
export {}; 