import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Grid,
  Button,
  TextField,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Paper,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import ScienceIcon from '@mui/icons-material/Science';
import axios, { AxiosError } from 'axios';

interface SignupDialogProps {
  open: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

const SignupDialog: React.FC<SignupDialogProps> = ({ open, onClose, isDarkMode }) => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<'doctor' | 'researcher' | ''>('');
  const [signupStep, setSignupStep] = useState(0);
  
  // Form states for doctor
  const [doctorForm, setDoctorForm] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    inpeNumber: '',
    metamaskAddress: '',
    specialization: '',
  });
  
  // Form states for researcher
  const [researcherForm, setResearcherForm] = useState({
    firstName: '',
    lastName: '',
    academicEmail: '',
    organization: '',
    motivation: '',
    researchSubject: '',
    dataNeeded: '',
  });
  
  // Form validation states
  const [doctorFormErrors, setDoctorFormErrors] = useState({
    firstName: false,
    lastName: false,
    phoneNumber: false,
    email: false,
    inpeNumber: false,
    metamaskAddress: false,
    specialization: false,
  });
  
  const [researcherFormErrors, setResearcherFormErrors] = useState({
    firstName: false,
    lastName: false,
    academicEmail: false,
    organization: false,
    motivation: false,
    researchSubject: false,
    dataNeeded: false,
  });
  
  const handleCloseDialog = () => {
    onClose();
    setUserType('');
    setSignupStep(0);
  };
  
  const handleUserTypeSelect = (type: 'doctor' | 'researcher') => {
    setUserType(type);
    setSignupStep(1);
  };
  
  const handleDoctorFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setDoctorForm({
      ...doctorForm,
      [name]: value,
    });
    // Clear error on change
    setDoctorFormErrors({
      ...doctorFormErrors,
      [name]: false,
    });
  };
  
  const handleResearcherFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setResearcherForm({
      ...researcherForm,
      [name]: value,
    });
    // Clear error on change
    setResearcherFormErrors({
      ...researcherFormErrors,
      [name]: false,
    });
  };
  
  const handleDoctorSpecializationChange = (e: any) => {
    setDoctorForm({
      ...doctorForm,
      specialization: e.target.value,
    });
    setDoctorFormErrors({
      ...doctorFormErrors,
      specialization: false,
    });
  };
  
  const validateDoctorForm = () => {
    const errors = {
      firstName: !doctorForm.firstName,
      lastName: !doctorForm.lastName,
      phoneNumber: !doctorForm.phoneNumber,
      email: !doctorForm.email || !/\S+@\S+\.\S+/.test(doctorForm.email),
      inpeNumber: !doctorForm.inpeNumber,
      metamaskAddress: !doctorForm.metamaskAddress || !/^0x[a-fA-F0-9]{40}$/.test(doctorForm.metamaskAddress),
      specialization: !doctorForm.specialization,
    };
    
    setDoctorFormErrors(errors);
    return !Object.values(errors).some(error => error);
  };
  
  const validateResearcherForm = () => {
    const errors = {
      firstName: !researcherForm.firstName,
      lastName: !researcherForm.lastName,
      academicEmail: !researcherForm.academicEmail || !/\S+@\S+\.\S+/.test(researcherForm.academicEmail),
      organization: !researcherForm.organization,
      motivation: !researcherForm.motivation,
      researchSubject: !researcherForm.researchSubject,
      dataNeeded: !researcherForm.dataNeeded,
    };
    
    setResearcherFormErrors(errors);
    return !Object.values(errors).some(error => error);
  };
  
  const handleSubmitDoctorForm = async () => {
    if (validateDoctorForm()) {
      try {
        console.log('Submitting doctor form:', doctorForm);
        // Send data to backend
        const response = await axios.post('http://localhost:8000/auth/register/doctor', doctorForm);
        console.log('Registration response:', response.data);
        
        // Close dialog and show success message
        alert('Registration successful! Please login with your MetaMask address.');
        handleCloseDialog();
        
        // Redirect to login
        navigate('/login/doctor');
      } catch (error) {
        console.error('Error registering doctor:', error);
        // Show error message to user
        const axiosError = error as AxiosError<{detail: string}>;
        alert(`Registration failed: ${axiosError.response?.data?.detail || 'Unknown error'}`);
      }
    }
  };
  
  const handleSubmitResearcherForm = async () => {
    if (validateResearcherForm()) {
      try {
        console.log('Submitting researcher form:', researcherForm);
        // Send data to backend
        const response = await axios.post('http://localhost:8000/auth/register/researcher', researcherForm);
        console.log('Registration response:', response.data);
        
        // Close dialog and show success message
        alert('Registration submitted for approval! You will be notified when your account is approved.');
        handleCloseDialog();
        
        // Redirect to login
        navigate('/login');
      } catch (error) {
        console.error('Error registering researcher:', error);
        // Show error message to user
        const axiosError = error as AxiosError<{detail: string}>;
        alert(`Registration failed: ${axiosError.response?.data?.detail || 'Unknown error'}`);
      }
    }
  };
  
  const handleNextStep = () => {
    if (userType === 'doctor' && signupStep === 1 && validateDoctorForm()) {
      setSignupStep(2);
    } else if (userType === 'researcher' && signupStep === 1 && validateResearcherForm()) {
      setSignupStep(2);
    }
  };
  
  const handleBackStep = () => {
    if (signupStep > 0) {
      setSignupStep(signupStep - 1);
    }
  };
  
  const handleSubmitForm = () => {
    if (userType === 'doctor') {
      handleSubmitDoctorForm();
    } else if (userType === 'researcher') {
      handleSubmitResearcherForm();
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleCloseDialog}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: isDarkMode ? '#1e1e1e' : '#fff',
          borderRadius: 3,
          backgroundImage: isDarkMode 
            ? 'radial-gradient(circle at 10% 20%, rgba(90, 92, 106, 0.05) 0%, rgba(32, 45, 58, 0.01) 81.3%)'
            : 'radial-gradient(circle at 10% 20%, rgba(230, 230, 250, 0.05) 0%, rgba(200, 220, 245, 0.02) 81.3%)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden'
        }
      }}
    >
      <DialogTitle sx={{ 
        borderBottom: '1px solid',
        borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        pb: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
          {signupStep === 0 ? 'Join Medical AI Platform' : 
           signupStep === 1 ? `${userType === 'doctor' ? 'Doctor' : 'Researcher'} Registration` :
           'Confirm Your Information'}
        </Typography>
        <IconButton onClick={handleCloseDialog} edge="end">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent sx={{ py: 4 }}>
        {/* Step indicator */}
        <Stepper activeStep={signupStep} sx={{ mb: 4 }}>
          <Step>
            <StepLabel>Select Role</StepLabel>
          </Step>
          <Step>
            <StepLabel>Fill Information</StepLabel>
          </Step>
          <Step>
            <StepLabel>Confirm</StepLabel>
          </Step>
        </Stepper>
        
        {/* Step 0: Select user type */}
        {signupStep === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom align="center" sx={{ mb: 3 }}>
              Please select your role
            </Typography>
            
            <Grid container spacing={3} justifyContent="center" sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <Card 
                  onClick={() => handleUserTypeSelect('doctor')}
                  sx={{ 
                    cursor: 'pointer', 
                    height: '100%',
                    transition: 'all 0.3s ease',
                    transform: userType === 'doctor' ? 'scale(1.05)' : 'scale(1)',
                    border: userType === 'doctor' ? '2px solid #3f51b5' : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: userType === 'doctor' ? '0 8px 20px rgba(63, 81, 181, 0.3)' : 'none',
                    bgcolor: isDarkMode ? '#2c2c2c' : '#fff',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Avatar 
                      sx={{ 
                        mx: 'auto', 
                        bgcolor: '#3f51b5', 
                        width: 70, 
                        height: 70,
                        mb: 2
                      }}
                    >
                      <MedicalServicesIcon sx={{ fontSize: 40 }} />
                    </Avatar>
                    <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                      Doctor
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Join as a medical professional to upload and analyze medical images, review AI-assisted diagnoses, and manage patient records.
                    </Typography>
                    <Chip 
                      label="Medical License Required" 
                      color="primary" 
                      variant="outlined" 
                      size="small" 
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card 
                  onClick={() => handleUserTypeSelect('researcher')}
                  sx={{ 
                    cursor: 'pointer', 
                    height: '100%',
                    transition: 'all 0.3s ease',
                    transform: userType === 'researcher' ? 'scale(1.05)' : 'scale(1)',
                    border: userType === 'researcher' ? '2px solid #9c27b0' : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: userType === 'researcher' ? '0 8px 20px rgba(156, 39, 176, 0.3)' : 'none',
                    bgcolor: isDarkMode ? '#2c2c2c' : '#fff',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Avatar 
                      sx={{ 
                        mx: 'auto', 
                        bgcolor: '#9c27b0', 
                        width: 70, 
                        height: 70,
                        mb: 2
                      }}
                    >
                      <ScienceIcon sx={{ fontSize: 40 }} />
                    </Avatar>
                    <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                      Researcher
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Join as a researcher to access anonymized data, view statistics and analytics, and export datasets for research purposes.
                    </Typography>
                    <Chip 
                      label="Academic Email Required" 
                      color="secondary" 
                      variant="outlined" 
                      size="small" 
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {/* Step 1: Fill in information for Doctor */}
        {signupStep === 1 && userType === 'doctor' && (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="firstName"
                name="firstName"
                label="First Name"
                value={doctorForm.firstName}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.firstName}
                helperText={doctorFormErrors.firstName ? "First name is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="lastName"
                name="lastName"
                label="Last Name"
                value={doctorForm.lastName}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.lastName}
                helperText={doctorFormErrors.lastName ? "Last name is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="email"
                name="email"
                label="Email Address"
                value={doctorForm.email}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.email}
                helperText={doctorFormErrors.email ? "Valid email is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="phoneNumber"
                name="phoneNumber"
                label="Phone Number"
                value={doctorForm.phoneNumber}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.phoneNumber}
                helperText={doctorFormErrors.phoneNumber ? "Phone number is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="inpeNumber"
                name="inpeNumber"
                label="INPE Number (Medical License)"
                value={doctorForm.inpeNumber}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.inpeNumber}
                helperText={doctorFormErrors.inpeNumber ? "INPE number is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required error={doctorFormErrors.specialization}>
                <InputLabel id="specialization-label">Specialization</InputLabel>
                <Select
                  labelId="specialization-label"
                  id="specialization"
                  name="specialization"
                  value={doctorForm.specialization}
                  onChange={handleDoctorSpecializationChange}
                  label="Specialization"
                >
                  <MenuItem value=""><em>Select</em></MenuItem>
                  <MenuItem value="Cardiology">Cardiology</MenuItem>
                  <MenuItem value="Neurology">Neurology</MenuItem>
                  <MenuItem value="Radiology">Radiology</MenuItem>
                  <MenuItem value="Oncology">Oncology</MenuItem>
                  <MenuItem value="Pediatrics">Pediatrics</MenuItem>
                  <MenuItem value="Internal Medicine">Internal Medicine</MenuItem>
                  <MenuItem value="Surgery">Surgery</MenuItem>
                  <MenuItem value="Dermatology">Dermatology</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
                {doctorFormErrors.specialization && (
                  <FormHelperText>Specialization is required</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="metamaskAddress"
                name="metamaskAddress"
                label="MetaMask Address"
                value={doctorForm.metamaskAddress}
                onChange={handleDoctorFormChange}
                error={doctorFormErrors.metamaskAddress}
                helperText={doctorFormErrors.metamaskAddress ? "Valid MetaMask address is required (0x...)" : ""}
                InputProps={{
                  endAdornment: (
                    <Button 
                      variant="outlined" 
                      size="small" 
                      onClick={() => {
                        if (window.ethereum) {
                          window.ethereum.request({ method: 'eth_requestAccounts' })
                            .then((accounts: string[]) => {
                              setDoctorForm({
                                ...doctorForm,
                                metamaskAddress: accounts[0],
                              });
                              setDoctorFormErrors({
                                ...doctorFormErrors,
                                metamaskAddress: false,
                              });
                            })
                            .catch((error: any) => {
                              console.error('Error connecting to MetaMask', error);
                            });
                        } else {
                          alert('MetaMask is not installed. Please install it to continue.');
                        }
                      }}
                      sx={{ ml: 1 }}
                    >
                      Connect
                    </Button>
                  ),
                }}
              />
            </Grid>
          </Grid>
        )}
        
        {/* Step 1: Fill in information for Researcher */}
        {signupStep === 1 && userType === 'researcher' && (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="firstName"
                name="firstName"
                label="First Name"
                value={researcherForm.firstName}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.firstName}
                helperText={researcherFormErrors.firstName ? "First name is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="lastName"
                name="lastName"
                label="Last Name"
                value={researcherForm.lastName}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.lastName}
                helperText={researcherFormErrors.lastName ? "Last name is required" : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="academicEmail"
                name="academicEmail"
                label="Academic Email Address"
                value={researcherForm.academicEmail}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.academicEmail}
                helperText={researcherFormErrors.academicEmail ? "Valid academic email is required" : "Please use your institutional email (.edu, .ac, etc.)"}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="organization"
                name="organization"
                label="Institution/Organization"
                value={researcherForm.organization}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.organization}
                helperText={researcherFormErrors.organization ? "Institution/Organization is required" : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="researchSubject"
                name="researchSubject"
                label="Research Subject/Area"
                value={researcherForm.researchSubject}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.researchSubject}
                helperText={researcherFormErrors.researchSubject ? "Research subject is required" : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="dataNeeded"
                name="dataNeeded"
                label="Data Types Needed for Research"
                value={researcherForm.dataNeeded}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.dataNeeded}
                helperText={researcherFormErrors.dataNeeded ? "Data types needed is required" : "Specify types of medical data needed (e.g., MRI scans, patient outcomes)"}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="motivation"
                name="motivation"
                label="Research Motivation"
                value={researcherForm.motivation}
                onChange={handleResearcherFormChange}
                error={researcherFormErrors.motivation}
                helperText={researcherFormErrors.motivation ? "Research motivation is required" : "Please explain why you chose our platform and your research goals"}
                multiline
                rows={4}
              />
            </Grid>
          </Grid>
        )}
        
        {/* Step 2: Confirmation */}
        {signupStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
              Please confirm your information
            </Typography>
            
            {userType === 'doctor' && (
              <Box sx={{ mb: 3 }}>
                <Paper sx={{ p: 3, bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', borderRadius: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                      <Typography variant="body1">{doctorForm.firstName} {doctorForm.lastName}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Contact</Typography>
                      <Typography variant="body1">{doctorForm.email}</Typography>
                      <Typography variant="body1">{doctorForm.phoneNumber}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Medical License</Typography>
                      <Typography variant="body1">{doctorForm.inpeNumber}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Specialization</Typography>
                      <Typography variant="body1">{doctorForm.specialization}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">MetaMask Address</Typography>
                      <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>{doctorForm.metamaskAddress}</Typography>
                    </Grid>
                  </Grid>
                </Paper>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
                  By submitting, you confirm that all information provided is accurate and that you are a licensed medical professional.
                </Typography>
              </Box>
            )}
            
            {userType === 'researcher' && (
              <Box sx={{ mb: 3 }}>
                <Paper sx={{ p: 3, bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', borderRadius: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                      <Typography variant="body1">{researcherForm.firstName} {researcherForm.lastName}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">Academic Email</Typography>
                      <Typography variant="body1">{researcherForm.academicEmail}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Institution/Organization</Typography>
                      <Typography variant="body1">{researcherForm.organization}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Research Subject/Area</Typography>
                      <Typography variant="body1">{researcherForm.researchSubject}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Data Needed</Typography>
                      <Typography variant="body1">{researcherForm.dataNeeded}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Research Motivation</Typography>
                      <Typography variant="body1">{researcherForm.motivation}</Typography>
                    </Grid>
                  </Grid>
                </Paper>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
                  By submitting, you confirm that all information provided is accurate and that you will comply with all data usage policies and ethical guidelines.
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
        {signupStep > 0 && (
          <Button onClick={handleBackStep}>
            Back
          </Button>
        )}
        <Box sx={{ flex: '1 1 auto' }} />
        {signupStep === 0 && (
          <Button onClick={handleCloseDialog}>
            Cancel
          </Button>
        )}
        {signupStep === 1 && (
          <Button 
            onClick={handleNextStep} 
            variant="contained" 
            color="primary"
          >
            Next
          </Button>
        )}
        {signupStep === 2 && (
          <Button 
            onClick={handleSubmitForm} 
            variant="contained" 
            color="primary"
          >
            Submit
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default SignupDialog; 