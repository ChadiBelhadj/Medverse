import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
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
} from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { useThemeContext } from '../App';
import { setAuthToken, setUserRole, setUserId, getAuthToken, getUserRole, getUserId, setupAxiosInterceptors } from '../utils/auth';
import { API_BASE_URL, AUTH_SETTINGS, REDIRECT_PATHS } from '../config';
import { useAuth } from '../contexts/AuthContext';

// Add Ethereum interface to Window object
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (request: { method: string; params?: any[] | undefined; }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}

const DoctorLogin: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { isDarkMode } = useThemeContext();
  const { user, login } = useAuth(); // Get auth context
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metamaskInstalled, setMetamaskInstalled] = useState(false);
  const [currentAccount, setCurrentAccount] = useState<string | null>(null);
  const [loginStep, setLoginStep] = useState<'connect'|'verifying'|'registered'|'notRegistered'>('connect');
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    // Configure Axios interceptors
    setupAxiosInterceptors();
    
    // Check if we already have an auth token
    const token = getAuthToken();
    const role = getUserRole();
    
    console.log("Initial auth check:", { 
      hasToken: !!token, 
      role, 
      isAlreadyAuthenticated: !!token && role === 'doctor' 
    });
    
    // If already authenticated as doctor, redirect to dashboard
    if (token && role === 'doctor') {
      console.log("Already authenticated as doctor, redirecting...");
      navigate('/doctor');
      return;
    }
    
    // Check if MetaMask is installed
    if (window.ethereum) {
      setMetamaskInstalled(true);
      
      // Check if already connected
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setCurrentAccount(accounts[0]);
            console.log("MetaMask already connected with account:", accounts[0]);
          }
        })
        .catch((err: any) => {
          console.error("Error checking MetaMask accounts:", err);
        });
    }
  }, [navigate]);

  // Log when user state changes
  useEffect(() => {
    if (user) {
      console.log("Auth context user updated:", user);
    }
  }, [user]);

  const connectToMetaMask = async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install it to continue.');
      return;
    }

    setIsLoading(true);
    setError(null);
    addDebugInfo("Connecting to MetaMask...");

    try {
      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setCurrentAccount(accounts[0]);
      addDebugInfo(`Connected to account: ${accounts[0]}`);
      
      // Check if the address is registered
      await checkIfAddressIsRegistered(accounts[0]);
      
      setIsLoading(false);
    } catch (error: any) {
      console.error('Error connecting to MetaMask:', error);
      setError(`Failed to connect to MetaMask: ${error.message || 'Unknown error'}`);
      addDebugInfo(`MetaMask connection error: ${error.message || 'Unknown error'}`);
      setIsLoading(false);
    }
  };
  
  const checkIfAddressIsRegistered = async (address: string) => {
    try {
      setLoginStep('verifying');
      addDebugInfo(`Checking if address ${address} is registered...`);
      
      // Vérifier si l'adresse est enregistrée dans la base de données
      console.log(`Checking if address ${address} is registered...`);
      const response = await axios.get(`${API_BASE_URL}/auth/doctor/check-address?address=${address}`);
      console.log('Check address response:', response.data);
      addDebugInfo(`Address check response: ${JSON.stringify(response.data)}`);
      
      if (response.data && response.data.registered) {
        console.log('Address is registered as doctor:', response.data);
        addDebugInfo("Address is registered as doctor ✅");
        setLoginStep('registered');
        return true;
      } else {
        console.log('Address is NOT registered as doctor');
        addDebugInfo("Address is NOT registered as doctor ❌");
        setLoginStep('notRegistered');
        setError('This MetaMask address is not registered as a doctor. Please register first.');
        return false;
      }
    } catch (error: any) {
      console.error('Error checking if address is registered:', error);
      addDebugInfo(`Error checking address: ${error.message || 'Unknown error'}`);
      setLoginStep('notRegistered');
      setError('Error verifying your MetaMask address. Please try again later.');
      return false;
    }
  };

  const addDebugInfo = (info: string) => {
    setDebugInfo(prev => `${prev}\n${new Date().toLocaleTimeString()}: ${info}`);
  };

  // Fonction pour se connecter directement avec l'adresse wallet sans signature MetaMask
  const loginDirectly = async () => {
    setIsLoading(true);
    setError(null);
    addDebugInfo("Tentative de connexion directe avec l'adresse wallet...");
    
    try {
      if (!currentAccount) {
        setError("Veuillez d'abord connecter votre portefeuille MetaMask.");
        return;
      }
      
      // Check if this is the special wallet address that can bypass signature
      const isSpecialAddress = currentAccount.toLowerCase() === "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4".toLowerCase() || 
                               currentAccount.toLowerCase() === "0x0AE2e13588466c0A2a399bd70EE131062a585AC2".toLowerCase();
      
      // Vérifier si l'adresse est autorisée (notre wallet spécifique)
      if (currentAccount.toLowerCase() !== "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4".toLowerCase() && 
          currentAccount.toLowerCase() !== "0x0AE2e13588466c0A2a399bd70EE131062a585AC2".toLowerCase()) {
        setError("La connexion directe n'est pas autorisée pour cette adresse.");
        addDebugInfo("Adresse non autorisée pour connexion directe");
        setIsLoading(false);
        return;
      }
      
      // Effacer le localStorage
      localStorage.clear();
      addDebugInfo("LocalStorage effacé");
      
      try {
        // Plusieurs formats à essayer pour résoudre les problèmes d'API
        addDebugInfo(`Essai de connexion directe avec adresse: ${currentAccount}`);
        
        // Essai avec forme brute
        try {
          const directResponse = await fetch(`${API_BASE_URL}/auth/direct-wallet-login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ address: currentAccount })
          });
          
          if (directResponse.ok) {
            const data = await directResponse.json();
            console.log('Login direct réussi via fetch:', data);
            addDebugInfo(`Connexion directe réussie via fetch! Status: ${directResponse.status}`);
            
            // Stocker les données d'authentification
            const token = data.access_token;
            const userId = data.user_id;
            const role = data.role;
            const name = data.name || '';
            const email = data.email || '';
            
            localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
            localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
            localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
            localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify({
              id: userId,
              role: role,
              ethAddress: currentAccount,
              firstName: name.split(' ')[0] || 'Doctor',
              lastName: name.split(' ').slice(1).join(' ') || '',
              email: email || '',
              profilePic: '/avatars/doctor.jpg'
            }));
            
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            alert('Connexion directe réussie! Redirection vers le tableau de bord...');
            
            setTimeout(() => {
              window.location.href = REDIRECT_PATHS.doctor;
            }, 1000);
            
            return;
          } else {
            const errorText = await directResponse.text();
            addDebugInfo(`Erreur fetch: ${directResponse.status} - ${errorText}`);
            console.error('Erreur de connexion directe via fetch:', errorText);
          }
        } catch (fetchError) {
          console.error('Erreur lors de la tentative fetch:', fetchError);
          addDebugInfo(`Erreur fetch: ${fetchError instanceof Error ? fetchError.message : 'erreur inconnue'}`);
        }
        
        // Si fetch a échoué, essayer avec Axios
        addDebugInfo("Tentative avec axios...");
        const loginResponse = await axios.post(
          `${API_BASE_URL}/auth/direct-wallet-login`, 
          `{"address":"${currentAccount}"}`,
          { 
            timeout: 10000,
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          }
        );
        
        console.log('Login response received:', loginResponse);
        console.log('Login success status:', loginResponse.status);
        console.log('Login response data:', loginResponse.data);
        addDebugInfo(`Login successful! Status: ${loginResponse.status}`);
        
        // Store auth data
        const token = loginResponse.data.access_token;
        const userId = loginResponse.data.user_id;
        const role = loginResponse.data.role;
        const name = loginResponse.data.name || '';
        const email = loginResponse.data.email || '';
        
        localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
        localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
        localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
        addDebugInfo("Auth token and user info stored in localStorage");
        
        // Store user object
        const userObject = {
          id: userId,
          role: role,
          ethAddress: currentAccount,
          firstName: name.split(' ')[0] || 'Doctor',
          lastName: name.split(' ').slice(1).join(' ') || '',
          email: email || '',
          profilePic: '/avatars/doctor.jpg'
        };
        localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(userObject));
        
        // Set up axios headers
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        addDebugInfo("Authentication complete, preparing redirect...");
        
        // Alert success
        alert('Connexion réussie! Redirection au tableau de bord...');
        
        // Redirect with delay
        setTimeout(() => {
          window.location.href = REDIRECT_PATHS.doctor;
        }, 1000);
        
      } catch (apiError: any) {
        console.error('API ERROR DETAILS:');
        console.error('Error object:', apiError);
        console.error('Error message:', apiError.message);
        
        if (apiError.response) {
          // The request was made and the server responded with a status code
          // that falls out of the range of 2xx
          console.error('Error response status:', apiError.response.status);
          console.error('Error response data:', apiError.response.data);
          console.error('Error response headers:', apiError.response.headers);
          setError(`Server error: ${apiError.response.status} - ${apiError.response.data?.detail || 'Unknown error'}`);
        } else if (apiError.request) {
          // The request was made but no response was received
          console.error('No response received. Request details:', apiError.request);
          setError('No response from server. Please check your network connection.');
        } else {
          // Something happened in setting up the request that triggered an Error
          console.error('Request setup error:', apiError.message);
          setError(`Error setting up request: ${apiError.message}`);
        }
        
        throw apiError; // Re-throw to be caught by outer catch block
      }
      
    } catch (error: any) {
      console.error('Authentication error:', error);
      setError(`Erreur: ${error?.message || 'Erreur inconnue'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithMetaMask = async () => {
    if (!currentAccount) {
      setError('Please connect your MetaMask wallet first.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    addDebugInfo("Starting MetaMask login process...");
    
    try {
      // Check if this is the special wallet address that can bypass signature
      const isSpecialAddress = currentAccount.toLowerCase() === "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4".toLowerCase() || 
                               currentAccount.toLowerCase() === "0x0AE2e13588466c0A2a399bd70EE131062a585AC2".toLowerCase();
      
      if (isSpecialAddress) {
        addDebugInfo("Special address detected, using direct login method...");
        console.log("Using direct login method for special address");
        
        // Clear local storage first
        localStorage.clear();
        addDebugInfo("Local storage cleared");
        
        try {
          // Try direct login endpoint
          const loginResponse = await axios.post(
            `${API_BASE_URL}/auth/direct-wallet-login`, 
            { address: currentAccount },
            { 
              timeout: 10000,
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            }
          );
          
          console.log('Login response received:', loginResponse);
          addDebugInfo(`Direct login successful! Status: ${loginResponse.status}`);
          
          // Store auth data
          const token = loginResponse.data.access_token;
          const userId = loginResponse.data.user_id;
          const role = loginResponse.data.role;
          const name = loginResponse.data.name || '';
          const email = loginResponse.data.email || '';
          
          localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
          localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
          localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
          
          // Store user object
          const userObject = {
            id: userId,
            role: role,
            ethAddress: currentAccount,
            firstName: name.split(' ')[0] || 'Doctor',
            lastName: name.split(' ').slice(1).join(' ') || '',
            email: email || '',
            profilePic: '/avatars/doctor.jpg'
          };
          localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(userObject));
          
          // Setup axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          addDebugInfo("Authentication complete, preparing redirect...");
          
          // Redirect to dashboard
          navigate('/doctor/dashboard');
          return;
        } catch (directError: any) {
          console.error('Direct login failed, falling back to normal flow:', directError);
          addDebugInfo(`Direct login failed: ${directError.message}, falling back to normal flow`);
          // Fall through to normal authentication if direct login fails
        }
      }
      
      // Normal authentication flow with MetaMask signature
      // Get a challenge message from the server
      console.log('Getting challenge for address:', currentAccount);
      addDebugInfo(`Getting challenge for address: ${currentAccount}`);
      
      // Debug the API URL
      console.log('Using API URL:', API_BASE_URL);
      addDebugInfo(`Using API URL: ${API_BASE_URL}`);
      
      const challengeResponse = await axios.get(`${API_BASE_URL}/auth/metamask-challenge?address=${currentAccount}`);
      console.log('Challenge response:', challengeResponse.data);
      addDebugInfo(`Challenge received successfully: ${challengeResponse.data.challenge.substring(0, 10)}...`);
      const { challenge } = challengeResponse.data;
      
      if (!challenge) {
        throw new Error('No challenge received from server');
      }
      
      // Check if MetaMask is available
      if (!window.ethereum) {
        throw new Error('MetaMask is not available');
      }
      
      // Sign the challenge message with MetaMask
      const message = `Sign this message to login to Medical AI Platform: ${challenge}`;
      console.log('Signing message with MetaMask:', message);
      addDebugInfo("Requesting signature from MetaMask...");
      
      let signature;
      try {
        signature = await window.ethereum.request({
          method: 'personal_sign',
          params: [message, currentAccount],
        });
        console.log('Signature received:', signature.substring(0, 10) + '...');
        addDebugInfo("Signature received successfully");
      } catch (signError) {
        console.error('MetaMask signature error:', signError);
        addDebugInfo(`MetaMask signature error: ${signError instanceof Error ? signError.message : 'Unknown error'}`);
        setError(`Failed to sign message with MetaMask: ${signError instanceof Error ? signError.message : 'Unknown error'}`);
        setIsLoading(false);
        return;
      }
      
      // Submit signature to server
      console.log('Sending login request to server...');
      addDebugInfo("Submitting signature to server...");
      const loginData = { address: currentAccount, signature, challenge };
      
      try {
        // Clear local storage first
        localStorage.clear();
        console.log('Local storage cleared');
        addDebugInfo("Local storage cleared");
        
        // Add detailed debugging for the request
        console.log('Full request details:');
        console.log('- API URL:', `${API_BASE_URL}/auth/login/metamask`);
        console.log('- Request data:', JSON.stringify({
          address: loginData.address,
          signature: loginData.signature.substring(0, 20) + '...',
          challenge: loginData.challenge
        }));
        
        addDebugInfo(`Sending POST to ${API_BASE_URL}/auth/login/metamask`);
        
        // Try with direct fetch first
        try {
          const directResponse = await fetch(`${API_BASE_URL}/auth/login/metamask`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(loginData)
          });
          
          if (!directResponse.ok) {
            throw new Error(`Server responded with status: ${directResponse.status}`);
          }
          
          const responseData = await directResponse.json();
          console.log('Login successful (fetch):', responseData);
          addDebugInfo(`Login successful via fetch! Status: ${directResponse.status}`);
          
          // Process the response data
          const token = responseData.access_token;
          const userId = responseData.user_id;
          const role = responseData.role;
          const name = responseData.name || '';
          const email = responseData.email || '';
          
          // Store auth data in localStorage
          localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
          localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
          localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
          addDebugInfo("Auth data stored in localStorage");
          
          // Store user object
          const userObject = {
            id: userId,
            role: role,
            ethAddress: currentAccount,
            firstName: name.split(' ')[0] || 'Doctor',
            lastName: name.split(' ').slice(1).join(' ') || '',
            email: email || '',
            profilePic: '/avatars/doctor.jpg'
          };
          localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(userObject));
          
          // Set up axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          addDebugInfo("Authentication complete, preparing redirect...");
          
          // Alert success
          alert('Connexion réussie! Redirection au tableau de bord...');
          
          // Redirect with delay
          setTimeout(() => {
            window.location.href = REDIRECT_PATHS.doctor;
          }, 1000);
          return;
        }
        catch (fetchError) {
          console.error('Fetch method failed, trying axios:', fetchError);
          addDebugInfo(`Fetch attempt failed: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}`);
          // Continue to axios method if fetch fails
        }
        
        // Make the API request with timeout and detailed error handling using axios as fallback
        try {
          const loginResponse = await axios.post(
            `${API_BASE_URL}/auth/login/metamask`, 
            loginData,
            { 
              timeout: 10000,
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            }
          );
          
          console.log('Login response received:', loginResponse);
          console.log('Login success status:', loginResponse.status);
          console.log('Login response data:', loginResponse.data);
          addDebugInfo(`Login successful! Status: ${loginResponse.status}`);
          
          // Store auth data
          const token = loginResponse.data.access_token;
          const userId = loginResponse.data.user_id;
          const role = loginResponse.data.role;
          const name = loginResponse.data.name || '';
          const email = loginResponse.data.email || '';
          
          localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
          localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
          localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
          addDebugInfo("Auth token and user info stored in localStorage");
          
          // Store user object
          const userObject = {
            id: userId,
            role: role,
            ethAddress: currentAccount,
            firstName: name.split(' ')[0] || 'Doctor',
            lastName: name.split(' ').slice(1).join(' ') || '',
            email: email || '',
            profilePic: '/avatars/doctor.jpg'
          };
          localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(userObject));
          
          // Set up axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          addDebugInfo("Authentication complete, preparing redirect...");
          
          // Alert success
          alert('Connexion réussie! Redirection au tableau de bord...');
          
          // Redirect with delay
          setTimeout(() => {
            window.location.href = REDIRECT_PATHS.doctor;
          }, 1000);
          
        } catch (apiError: any) {
          console.error('API ERROR DETAILS:');
          console.error('Error object:', apiError);
          console.error('Error message:', apiError.message);
          
          if (apiError.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            console.error('Error response status:', apiError.response.status);
            console.error('Error response data:', apiError.response.data);
            console.error('Error response headers:', apiError.response.headers);
            setError(`Server error: ${apiError.response.status} - ${apiError.response.data?.detail || 'Unknown error'}`);
          } else if (apiError.request) {
            // The request was made but no response was received
            console.error('No response received. Request details:', apiError.request);
            setError('No response from server. Please check your network connection.');
          } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Request setup error:', apiError.message);
            setError(`Error setting up request: ${apiError.message}`);
          }
          
          throw apiError; // Re-throw to be caught by outer catch block
        }
        
      } catch (loginError: any) {
        console.error('Login request failed:', loginError);
        setError(`Échec de l'authentification: ${loginError?.response?.data?.detail || loginError?.message || 'Erreur inconnue'}`);
      }
      
    } catch (error: any) {
      console.error('Authentication error:', error);
      setError(`Erreur: ${error?.message || 'Erreur inconnue'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Grid container component="main" sx={{ height: '100vh', overflow: 'auto' }}>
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
              Doctor Login Portal
            </Typography>
            <Typography variant="h5" sx={{ mb: 4 }}>
              Connect with MetaMask to access your account
            </Typography>
            <Typography variant="body1" sx={{ maxWidth: 700, mx: 'auto' }}>
              L'authentification via MetaMask permet à un médecin de se connecter en utilisant son portefeuille Ethereum. 
              Cette méthode sécurisée garantit que seuls les médecins enregistrés peuvent accéder à leurs données médicales sensibles.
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
            <MedicalServicesIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography component="h1" variant="h4" sx={{ mt: 2, fontWeight: 'bold' }}>
            Doctor Sign In
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4, textAlign: 'center' }}>
            Use your MetaMask wallet to securely authenticate
          </Typography>
        
          {error && (
            <Alert severity="error" sx={{ mb: 3, width: '100%' }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ mt: 1, width: '100%' }}>
            {!metamaskInstalled ? (
              <Card sx={{ mb: 3, p: 3, borderRadius: 2, bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" component="div" gutterBottom>
                    MetaMask Not Detected
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    To log in as a doctor, you need to install the MetaMask extension.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    component="a" 
                    href="https://metamask.io/download/" 
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ borderRadius: 2 }}
                  >
                    Install MetaMask
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {currentAccount ? (
                  <Box>
                    <Paper sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.1), borderRadius: 2, mb: 3 }}>
                      <Typography variant="subtitle1" color="primary" fontWeight="medium">Connected Account</Typography>
                      <Typography variant="body2" sx={{ 
                        wordBreak: 'break-all', 
                        fontFamily: 'monospace',
                        p: 1,
                        mt: 1,
                        borderRadius: 1,
                        bgcolor: alpha(theme.palette.background.paper, 0.5)
                      }}>
                        {currentAccount}
                      </Typography>
                    </Paper>
                    {loginStep === 'verifying' ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                        <CircularProgress />
                      </Box>
                    ) : (
                      <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        onClick={loginWithMetaMask}
                        disabled={isLoading || loginStep === 'notRegistered'}
                        sx={{ 
                          mt: 2,
                          bgcolor: theme.palette.primary.main,
                          py: 1.5,
                          borderRadius: 2,
                          fontWeight: 'bold',
                          '&:hover': {
                            bgcolor: theme.palette.primary.dark,
                            boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                          }
                        }}
                      >
                        {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign in with MetaMask'}
                      </Button>
                    )}
                  </Box>
                ) : (
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={connectToMetaMask}
                    disabled={isLoading}
                    startIcon={<AccountBalanceWalletIcon />}
                    sx={{ 
                      bgcolor: '#f5851f',
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 'bold',
                      '&:hover': {
                        bgcolor: '#e2761b',
                        boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                      }
                    }}
                  >
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Connect MetaMask'}
                  </Button>
                )}
              </Box>
            )}
            
            <Divider sx={{ my: 4 }} />
            
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Don't have an account yet?
              </Typography>
              <Button 
                variant="outlined" 
                component={RouterLink}
                to="/"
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

export default DoctorLogin; 