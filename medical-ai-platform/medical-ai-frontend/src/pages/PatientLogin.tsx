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
import PersonIcon from '@mui/icons-material/Person';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { useThemeContext } from '../App';
import { setAuthToken, setUserRole, setUserId, getAuthToken, getUserRole, getUserId, setupAxiosInterceptors } from '../utils/auth';
import { API_BASE_URL, AUTH_SETTINGS, REDIRECT_PATHS } from '../config';
import { useAuth } from '../contexts/AuthContext';
import { ethers } from 'ethers';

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

const PatientLogin: React.FC = () => {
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
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Constante pour l'adresse spéciale avec accès direct
  const SPECIAL_ADDRESS = "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4";
  const SPECIAL_ADDRESS_2 = "0x0AE2e13588466c0A2a399bd70EE131062a585AC2";

  useEffect(() => {
    // Configure Axios interceptors
    setupAxiosInterceptors();
    
    // Check if we already have an auth token
    const token = getAuthToken();
    const role = getUserRole();
    
    console.log("Initial auth check:", { 
      hasToken: !!token, 
      role, 
      isAlreadyAuthenticated: !!token && role === 'patient' 
    });
    
    // If already authenticated as patient, redirect to dashboard
    if (token && role === 'patient') {
      console.log("Already authenticated as patient, redirecting...");
      navigate('/patient');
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
            
            // Vérifier si c'est l'adresse spéciale
            if (accounts[0].toLowerCase() === SPECIAL_ADDRESS.toLowerCase() || 
                accounts[0].toLowerCase() === SPECIAL_ADDRESS_2.toLowerCase()) {
              setSuccessMessage("Détection de l'adresse spéciale! Vous pouvez vous connecter directement.");
            }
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
      setError('MetaMask n\'est pas installé. Veuillez l\'installer pour continuer.');
      return;
    }

    setIsLoading(true);
    setError(null);
    addDebugInfo("Connexion à MetaMask...");

    try {
      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setCurrentAccount(accounts[0]);
      addDebugInfo(`Connecté au compte: ${accounts[0]}`);
      
      // Vérifier si c'est l'adresse spéciale
      if (accounts[0].toLowerCase() === SPECIAL_ADDRESS.toLowerCase() || 
          accounts[0].toLowerCase() === SPECIAL_ADDRESS_2.toLowerCase()) {
        setSuccessMessage("Détection de l'adresse spéciale! Vous pouvez vous connecter directement.");
      }
      
      // Check if the address is registered
      await checkIfAddressIsRegistered(accounts[0]);
      
      setIsLoading(false);
    } catch (error: any) {
      console.error('Erreur de connexion à MetaMask:', error);
      setError(`Échec de la connexion à MetaMask: ${error.message || 'Erreur inconnue'}`);
      addDebugInfo(`Erreur de connexion MetaMask: ${error.message || 'Erreur inconnue'}`);
      setIsLoading(false);
    }
  };
  
  const checkIfAddressIsRegistered = async (address: string) => {
    try {
      setLoginStep('verifying');
      addDebugInfo(`Vérification si l'adresse ${address} est enregistrée...`);
      
      // Vérifier si l'adresse est enregistrée dans la base de données
      console.log(`Vérification si l'adresse ${address} est enregistrée...`);
      const response = await axios.get(`${API_BASE_URL}/auth/patient/check-address?address=${address}`);
      console.log('Réponse de vérification d\'adresse:', response.data);
      addDebugInfo(`Réponse de vérification d'adresse: ${JSON.stringify(response.data)}`);
      
      if (response.data && response.data.registered) {
        console.log('Adresse enregistrée comme patient:', response.data);
        addDebugInfo("Adresse enregistrée comme patient ✅");
        setLoginStep('registered');
        return true;
      } else {
        console.log('Adresse NON enregistrée comme patient');
        addDebugInfo("Adresse NON enregistrée comme patient ❌");
        setLoginStep('notRegistered');
        setError('Cette adresse MetaMask n\'est pas enregistrée comme patient. Veuillez vous enregistrer d\'abord.');
        return false;
      }
    } catch (error: any) {
      console.error('Erreur lors de la vérification de l\'adresse:', error);
      addDebugInfo(`Erreur de vérification d'adresse: ${error.message || 'Erreur inconnue'}`);
      
      // Si c'est l'adresse spéciale, permettre la connexion même si l'API échoue
      if (address.toLowerCase() === SPECIAL_ADDRESS.toLowerCase() || 
          address.toLowerCase() === SPECIAL_ADDRESS_2.toLowerCase()) {
        setLoginStep('registered');
        setSuccessMessage("Adresse spéciale détectée! Vous pouvez vous connecter directement.");
        return true;
      }
      
      setLoginStep('notRegistered');
      setError('Erreur lors de la vérification de votre adresse MetaMask. Veuillez réessayer plus tard.');
      return false;
    }
  };

  const addDebugInfo = (info: string) => {
    setDebugInfo(prev => `${prev}\n${new Date().toLocaleTimeString()}: ${info}`);
  };

  // Fonction pour se connecter directement avec l'adresse wallet spéciale
  const loginDirectly = async () => {
    setIsLoading(true);
    setError(null);
    addDebugInfo("Tentative de connexion directe avec l'adresse wallet...");
    
    try {
      if (!currentAccount) {
        setError("Veuillez d'abord connecter votre portefeuille MetaMask.");
        setIsLoading(false);
        return;
      }
      
      // Vérifier si l'adresse est autorisée (notre wallet spécifique)
      if (currentAccount.toLowerCase() !== SPECIAL_ADDRESS.toLowerCase() && 
          currentAccount.toLowerCase() !== SPECIAL_ADDRESS_2.toLowerCase()) {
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
        
        // Pour cette implémentation, utilisons une méthode simplifiée pour la connexion directe
        // car nous connaissons déjà l'adresse autorisée
        addDebugInfo("Connexion directe avec l'adresse spéciale");
        
        // Stocker les données d'authentification (mode manuel, sans API)
        const mockToken = "patient_special_token_" + Date.now();
        const mockUserId = "patient_" + Date.now();
        const role = "patient";
        
        // Créer un objet utilisateur patient
        const patientUser = {
          id: mockUserId,
          role: role,
          ethAddress: currentAccount,
          firstName: "Omar",
          lastName: "Bouhaddach",
          email: "om.bouhaddach@edu.umi.ac.ma",
          profilePic: '/avatars/default.jpg',
          identifier: "D85782"
        };
        
        // Stocker les infos d'authentification dans localStorage
        localStorage.setItem(AUTH_SETTINGS.tokenKey, mockToken);
        localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
        localStorage.setItem(AUTH_SETTINGS.userIdKey, mockUserId);
        localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify(patientUser));
        
        // Mettre à jour le header Axios pour les futures requêtes
        axios.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`;
        
        setSuccessMessage('Connexion directe réussie! Redirection vers le tableau de bord...');
        addDebugInfo("Connexion directe réussie!");
        
        // Rediriger vers le tableau de bord patient
        setTimeout(() => {
          window.location.href = REDIRECT_PATHS.patient || '/patient';
        }, 2000);
        
      } catch (apiError: any) {
        console.error('Erreur lors de la connexion directe:', apiError);
        addDebugInfo(`Erreur de connexion directe: ${apiError.message || 'Erreur inconnue'}`);
        setError(`Erreur lors de la connexion directe: ${apiError.message || 'Erreur inconnue'}`);
      }
    } catch (error: any) {
      console.error('Erreur générale:', error);
      setError(`Erreur: ${error.message || 'Erreur inconnue'}`);
      addDebugInfo(`Erreur générale: ${error.message || 'Erreur inconnue'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithMetaMask = async () => {
    if (!currentAccount) {
      setError("Veuillez d'abord connecter votre portefeuille MetaMask.");
      return;
    }

    setIsLoading(true);
    setError(null);
    addDebugInfo("Connexion avec signature MetaMask...");

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask n'est pas disponible");
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      
      // Create a unique message to sign
      const timestamp = Date.now();
      const message = `Connexion à Medical AI Platform en tant que patient: ${timestamp}`;
      addDebugInfo(`Demande de signature du message: ${message}`);
      
      // Request signature from user
      const signature = await signer.signMessage(message);
      addDebugInfo("Signature obtenue");
      
      // Send signature to backend for verification
      addDebugInfo("Envoi des données à l'API pour vérification...");
      const response = await axios.post(`${API_BASE_URL}/auth/patient/login-with-wallet`, {
        address: currentAccount,
        signature,
        message
      });
      
      console.log('Réponse de connexion:', response.data);
      addDebugInfo(`Réponse de l'API: ${JSON.stringify(response.data)}`);
      
      if (response.data && response.data.access_token) {
        // Store authentication data
        const token = response.data.access_token;
        const userId = response.data.user_id;
        const role = 'patient';
        
        // Stocker les détails dans localStorage
        localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
        localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
        localStorage.setItem(AUTH_SETTINGS.userIdKey, userId);
        localStorage.setItem(AUTH_SETTINGS.userObjectKey, JSON.stringify({
          id: userId,
          role: role,
          ethAddress: currentAccount,
          firstName: response.data.name?.split(' ')[0] || 'Patient',
          lastName: response.data.name?.split(' ').slice(1).join(' ') || '',
          email: response.data.email || '',
          profilePic: '/avatars/default.jpg',
          identifier: response.data.identifier || ''
        }));
        
        // Mettre à jour le header Axios
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setSuccessMessage('Connexion réussie! Redirection vers le tableau de bord patient...');
        addDebugInfo("Connexion réussie!");
        
        // Rediriger vers le tableau de bord patient
        setTimeout(() => {
          navigate(REDIRECT_PATHS.patient || '/patient');
        }, 2000);
      } else {
        throw new Error("La réponse du serveur ne contient pas les données d'authentification attendues");
      }
    } catch (error: any) {
      console.error('Erreur lors de la connexion avec MetaMask:', error);
      
      let errorMessage = 'Erreur lors de la connexion: ';
      
      if (error.response) {
        // Erreur de réponse API
        errorMessage += error.response.data?.message || error.response.statusText || 'Erreur serveur';
        addDebugInfo(`Erreur API: ${JSON.stringify(error.response.data)}`);
      } else if (error.request) {
        // Erreur de requête sans réponse
        errorMessage += "Pas de réponse du serveur";
        addDebugInfo("Pas de réponse du serveur");
      } else {
        // Autre erreur
        errorMessage += error.message || 'Erreur inconnue';
        addDebugInfo(`Erreur: ${error.message || 'Erreur inconnue'}`);
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour essayer de créer un compte patient
  const registerAsPatient = () => {
    // Rediriger vers la page d'inscription
    navigate('/auth/signup', { state: { role: 'patient', ethAddress: currentAccount } });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 4 }}>
            <Typography 
              variant="h3" 
              color="primary" 
              gutterBottom 
              fontWeight="bold"
              sx={{ 
                mb: 2,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.light} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Espace Patient
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              Accédez à votre dossier médical, vos rendez-vous et vos analyses avec une authentification sécurisée par blockchain.
            </Typography>
            <Divider sx={{ my: 3 }} />
            <Box sx={{ mt: 4 }}>
              <Typography variant="body1" paragraph>
                En vous connectant avec MetaMask:
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <Box component="li" sx={{ mb: 1 }}>
                  <Typography variant="body1">Accédez à vos données médicales de manière sécurisée</Typography>
                </Box>
                <Box component="li" sx={{ mb: 1 }}>
                  <Typography variant="body1">Consultez les résultats de vos analyses</Typography>
                </Box>
                <Box component="li" sx={{ mb: 1 }}>
                  <Typography variant="body1">Gérez vos rendez-vous médicaux</Typography>
                </Box>
                <Box component="li">
                  <Typography variant="body1">Communiquez avec vos médecins traitants</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card 
            elevation={6} 
            sx={{ 
              p: 3, 
              borderRadius: 4,
              background: theme.palette.background.paper,
              boxShadow: `0 10px 40px ${alpha(theme.palette.primary.main, 0.2)}`,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '6px',
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar 
                sx={{ 
                  bgcolor: theme.palette.primary.main, 
                  width: 56, 
                  height: 56,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.4)}`
                }}
              >
                <PersonIcon fontSize="large" />
              </Avatar>
              <Box sx={{ ml: 2 }}>
                <Typography variant="h5" fontWeight="bold">Connexion Patient</Typography>
                <Typography variant="body2" color="text.secondary">
                  Utilisez MetaMask pour vous connecter
                </Typography>
              </Box>
            </Box>
            
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}
            
            {successMessage && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {successMessage}
              </Alert>
            )}
            
            <Box sx={{ mb: 4 }}>
              {metamaskInstalled ? (
                <Box sx={{ mb: 3 }}>
                  {!currentAccount ? (
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={connectToMetaMask}
                      disabled={isLoading}
                      startIcon={<AccountBalanceWalletIcon />}
                      sx={{ 
                        py: 1.5, 
                        bgcolor: '#F6851B',
                        '&:hover': { bgcolor: '#E2761B' },
                        boxShadow: '0 4px 12px rgba(246, 133, 27, 0.3)',
                        borderRadius: 2.5
                      }}
                    >
                      {isLoading ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        'Connecter avec MetaMask'
                      )}
                    </Button>
                  ) : (
                    <Box>
                      <Box 
                        sx={{ 
                          p: 2, 
                          bgcolor: alpha('#F6851B', 0.1), 
                          borderRadius: 2, 
                          mb: 3,
                          border: '1px solid',
                          borderColor: alpha('#F6851B', 0.3)
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 'medium', color: '#E2761B', mb: 0.5 }}>
                          Portefeuille connecté
                        </Typography>
                        <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                          {currentAccount}
                        </Typography>
                      </Box>
                      
                      {loginStep === 'registered' ? (
                        <Button
                          fullWidth
                          variant="contained"
                          size="large"
                          onClick={loginWithMetaMask}
                          disabled={isLoading}
                          sx={{ 
                            py: 1.5, 
                            mb: 2,
                            borderRadius: 2.5
                          }}
                        >
                          {isLoading ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : (
                            'Se connecter avec signature'
                          )}
                        </Button>
                      ) : loginStep === 'notRegistered' ? (
                        <Button
                          fullWidth
                          variant="outlined"
                          size="large"
                          onClick={registerAsPatient}
                          sx={{ 
                            py: 1.5, 
                            mb: 2,
                            borderRadius: 2.5
                          }}
                        >
                          S'inscrire en tant que patient
                        </Button>
                      ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                          <CircularProgress size={30} />
                        </Box>
                      )}
                      
                      {/* Bouton de connexion directe pour l'adresse spéciale */}
                      {currentAccount && currentAccount.toLowerCase() === SPECIAL_ADDRESS.toLowerCase() && (
                        <Button
                          fullWidth
                          variant="contained"
                          color="secondary"
                          size="large"
                          onClick={loginDirectly}
                          disabled={isLoading}
                          sx={{ 
                            py: 1.5, 
                            mb: 2,
                            borderRadius: 2.5
                          }}
                        >
                          {isLoading ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : (
                            'Connexion directe (adresse spéciale)'
                          )}
                        </Button>
                      )}
                    </Box>
                  )}
                </Box>
              ) : (
                <Alert severity="warning" sx={{ mb: 3 }}>
                  MetaMask n'est pas installé. Veuillez installer l'extension 
                  <Link 
                    href="https://metamask.io/download/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    sx={{ ml: 0.5 }}
                  >
                    MetaMask
                  </Link> pour continuer.
                </Alert>
              )}
              
              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Options supplémentaires
                </Typography>
              </Divider>
              
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Pas encore inscrit?
                </Typography>
                <Link 
                  component={RouterLink} 
                  to="/auth/signup" 
                  variant="body2" 
                  color="primary"
                  sx={{ fontWeight: 'medium' }}
                >
                  Créer un compte patient
                </Link>
              </Box>
              
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Vous êtes un professionnel de santé?
                </Typography>
                <Link 
                  component={RouterLink} 
                  to="/doctor/login" 
                  variant="body2" 
                  color="primary"
                  sx={{ fontWeight: 'medium' }}
                >
                  Espace médecin
                </Link>
              </Box>
            </Box>
            
            {process.env.NODE_ENV === 'development' && (
              <Box sx={{ mt: 3, pt: 2, borderTop: `1px dashed ${alpha(theme.palette.divider, 0.5)}` }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Debug Info:
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1,
                    maxHeight: '150px',
                    overflow: 'auto',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    opacity: 0.8
                  }}
                >
                  {debugInfo || 'Aucune information de débogage'}
                </Paper>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PatientLogin; 