import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getUserRole, getAuthToken, getUserId } from '../utils/auth';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface PrivateRouteProps {
  children: React.ReactNode;
  role: 'doctor' | 'patient' | 'researcher';
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, role }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
  const [authResult, setAuthResult] = useState<{allowed: boolean, method: string}>({allowed: false, method: ''});
  const [isRedirecting, setIsRedirecting] = useState(false);
  
  useEffect(() => {
    console.log('==========================================');
    console.log(`PrivateRoute check for ${role} at ${location.pathname}`);
    console.log('Context Auth state:', { 
      hasUser: !!user, 
      userRole: user?.role, 
      loading,
      path: location.pathname 
    });
    
    // Check localStorage methods
    const token = getAuthToken();
    const userId = getUserId();
    const storedRole = getUserRole();
    const storedUser = localStorage.getItem('user');
    
    console.log('Local Storage Auth data:', { 
      hasToken: !!token, 
      hasUserId: !!userId, 
      storedRole, 
      hasStoredUser: !!storedUser
    });
    
    // Attempt to parse user object
    let parsedUser = null;
    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
        console.log('Parsed user object:', {
          id: parsedUser.id,
          role: parsedUser.role,
          ethAddress: parsedUser.ethAddress?.substring(0, 10) + '...'
        });
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
    
    // Determine access based on multiple verification methods
    if (user && user.role === role) {
      console.log('✅ Access granted via Auth Context');
      setAuthResult({allowed: true, method: 'context'});
    } else if (token && storedRole === role) {
      console.log('✅ Access granted via token+role check');
      setAuthResult({allowed: true, method: 'token'});
    } else if (parsedUser && parsedUser.role === role) {
      console.log('✅ Access granted via stored user object');
      setAuthResult({allowed: true, method: 'stored_user'});
    } else {
      console.log('❌ Access denied. No valid authentication found for role:', role);
      setAuthResult({allowed: false, method: 'none'});
      
      // Additional debug info for troubleshooting
      if (storedRole && storedRole !== role) {
        console.log(`⚠️ Role mismatch: found ${storedRole}, expected ${role}`);
      }
      if (!token && storedRole === role) {
        console.log('⚠️ Missing token but role matches');
      }
    }
    
    setHasCheckedAuth(true);
    console.log('==========================================');
  }, [user, role, loading, location.pathname]);

  // Handle redirect with a small delay to ensure all localStorage operations complete
  useEffect(() => {
    if (hasCheckedAuth && !authResult.allowed && !isRedirecting) {
      console.log(`Setting up redirect to /login/${role} from ${location.pathname}`);
      setIsRedirecting(true);
      
      // Small delay to ensure localStorage operations are complete
      setTimeout(() => {
        console.log(`Performing redirect to /login/${role} now`);
      }, 300);
    }
  }, [hasCheckedAuth, authResult.allowed, isRedirecting, role, location.pathname]);

  // During loading or initial check, show loading indicator
  if (loading || !hasCheckedAuth) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <CircularProgress size={40} />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Verifying authentication...
        </Typography>
      </Box>
    );
  }
  
  // If authenticated with correct role, show children
  if (authResult.allowed) {
    return <>{children}</>;
  }
  
  // Otherwise redirect to appropriate login
  console.log(`Redirecting to /login/${role} from ${location.pathname}`);
  return <Navigate to={`/login/${role}`} state={{ from: location }} replace />;
}

export default PrivateRoute; 