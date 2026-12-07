import React, { createContext, useState, useContext, useMemo, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import DoctorDashboard from './pages/doctor/Dashboard';
import PatientDashboard from './pages/patient/Dashboard';
import ResearcherDashboard from './pages/researcher/Dashboard';
import PrivateRoute from './components/PrivateRoute';
import DiabetesPrediction from './pages/doctor/DiabetesPrediction';
import DiabetesImageAnalysis from './pages/doctor/DiabetesImageAnalysis';
import ImageAnalysis from './pages/doctor/ImageAnalysis';
import ReportsPage from './pages/doctor/ReportsPage';
import { AuthProvider } from './contexts/AuthContext';
import LoginRouter from './pages/LoginRouter';
import DoctorLogin from './pages/DoctorLogin';
import PatientLogin from './pages/PatientLogin';
import ResearcherLogin from './pages/ResearcherLogin';

// Create Theme Context
interface ThemeContextProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextProps>({
  isDarkMode: true,
  toggleTheme: () => {},
});

export const useThemeContext = () => useContext(ThemeContext);

function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Create the theme
  const theme = useMemo(() => createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: {
        main: '#3f51b5', // Indigo
        light: '#757de8',
        dark: '#002984',
      },
      secondary: {
        main: '#00bcd4', // Cyan
        light: '#62efff',
        dark: '#008ba3',
      },
      error: {
        main: '#f44336', // Red
      },
      background: {
        default: isDarkMode ? '#000000' : '#f5f5f5',
        paper: isDarkMode ? '#121212' : '#ffffff',
      },
      text: {
        primary: isDarkMode ? '#ffffff' : '#000000',
        secondary: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
      },
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontWeight: 500,
      },
      h2: {
        fontWeight: 500,
      },
      h3: {
        fontWeight: 500,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 8,
            padding: '10px 20px',
          },
          containedPrimary: {
            boxShadow: '0px 3px 5px rgba(0, 0, 0, 0.2)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: 8,
          },
          elevation1: {
            boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.08)',
          },
        },
      },
    },
  }), [isDarkMode]);

  const themeContextValue = useMemo(() => ({
    isDarkMode,
    toggleTheme,
  }), [isDarkMode]);

  // Ajouter la vérification d'authentification existante au démarrage pour debugging
  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');
    const user = localStorage.getItem('user');
    
    console.log('App initial auth state:');
    console.log('- Auth token:', authToken ? 'exists' : 'none');
    console.log('- User role:', userRole);
    console.log('- User ID:', userId);
    console.log('- User object:', user ? 'exists' : 'none');
    
    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        console.log('- Parsed user:', parsedUser);
      } catch (e) {
        console.error('Error parsing user object:', e);
      }
    }
  }, []);

  return (
    <ThemeContext.Provider value={themeContextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginRouter />} />
              <Route path="/login/doctor" element={<DoctorLogin />} />
              <Route path="/login/patient" element={<PatientLogin />} />
              <Route path="/login/standard" element={<ResearcherLogin />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/doctor"
                element={
                  <PrivateRoute role="doctor">
                    <DoctorDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/doctor/dashboard"
                element={
                  <PrivateRoute role="doctor">
                    <DoctorDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/doctor/*"
                element={
                  <PrivateRoute role="doctor">
                    <DoctorDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/patient/*"
                element={
                  <PrivateRoute role="patient">
                    <PatientDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/researcher/*"
                element={
                  <PrivateRoute role="researcher">
                    <ResearcherDashboard />
                  </PrivateRoute>
                }
              />
              <Route path="/doctor/diabetes-prediction" element={
                <PrivateRoute role="doctor">
                  <DiabetesPrediction />
                </PrivateRoute>
              } />
              <Route path="/doctor/diabetes-image-analysis" element={
                <PrivateRoute role="doctor">
                  <DiabetesImageAnalysis />
                </PrivateRoute>
              } />
              <Route path="/doctor/image-analysis" element={
                <PrivateRoute role="doctor">
                  <ImageAnalysis />
                </PrivateRoute>
              } />
              <Route path="/doctor/reports" element={
                <PrivateRoute role="doctor">
                  <ReportsPage />
                </PrivateRoute>
              } />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export default App;
