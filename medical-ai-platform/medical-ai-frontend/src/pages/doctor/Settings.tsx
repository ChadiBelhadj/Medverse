import React, { useState, useEffect, ChangeEvent } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Divider, Switch, FormControlLabel, FormGroup, Checkbox, Select, MenuItem, InputLabel, FormControl, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Tooltip, Grid, Snackbar, CircularProgress, SelectChangeEvent
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import MuiAlert from '@mui/material/Alert';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
  { value: 'ar', label: 'Arabic' },
  // Add more as needed
];

const timezoneOptions = [
  { value: 'UTC', label: 'UTC' },
  { value: 'Europe/Paris', label: 'Europe/Paris' },
  { value: 'America/New_York', label: 'America/New_York' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai' },
  // Add more as needed
];

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Form state
  const [profile, setProfile] = useState({ firstName: '', lastName: '', email: '', specialty: '' });
  const [commPrefs, setCommPrefs] = useState({ email: true, sms: false, push: true });
  const [language, setLanguage] = useState('en');
  const [timezone, setTimezone] = useState('UTC');

  // Fetch doctor data on mount
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_BASE}/doctors/${user.id}`);
        const data = res.data;
        // Split name into first/last if possible
        const [firstName, ...lastArr] = (data.name || '').split(' ');
        setProfile({
          firstName: firstName || '',
          lastName: lastArr.join(' ') || '',
          email: data.email || '',
          specialty: data.specialty || '',
        });
        setCommPrefs({
          email: data.comm_email ?? true,
          sms: data.comm_sms ?? false,
          push: data.comm_push ?? true,
        });
        setLanguage(data.preferred_language || 'en');
        setTimezone(data.timezone || 'UTC');
      } catch (err) {
        
        console.error('Error fetching doctor settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Handlers
  const handleProfileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  const handleCommPrefChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCommPrefs({ ...commPrefs, [e.target.name]: e.target.checked });
  };
  const handleLanguageChange = (e: SelectChangeEvent<string>) => setLanguage(e.target.value);
  const handleTimezoneChange = (e: SelectChangeEvent<string>) => setTimezone(e.target.value);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      // Compose the doctor update payload
      const payload = {
        name: `${profile.firstName} ${profile.lastName}`.trim(),
        email: profile.email,
        specialty: profile.specialty,
        comm_email: commPrefs.email,
        comm_sms: commPrefs.sms,
        comm_push: commPrefs.push,
        preferred_language: language,
        timezone,
      };
      await axios.put(`${API_BASE}/doctors/${user.id}`, payload);
      setSuccess('Settings saved successfully!');
    } catch (err) {
      setError('Failed to save settings.');
      console.error('Error saving doctor settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/doctors/${user.id}`);
      setSuccess('Account deleted.');
      setTimeout(() => {
        logout();
        navigate('/');
      }, 1200);
    } catch (err) {
      setError('Failed to delete account.');
      console.error('Error deleting doctor account:', err);
    } finally {
      setLoading(false);
      setDeleteDialogOpen(false);
    }
  };

  if (loading || !user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', mt: 4, mb: 6 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Account Settings
      </Typography>
      {error && <MuiAlert severity="error" sx={{ mb: 2 }}>{error}</MuiAlert>}
      {success && <MuiAlert severity="success" sx={{ mb: 2 }}>{success}</MuiAlert>}
      
      {/* Profile Section */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Profile</Typography>
        <Divider sx={{ mb: 2 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField label="First Name" name="firstName" value={profile.firstName} onChange={handleProfileChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Last Name" name="lastName" value={profile.lastName} onChange={handleProfileChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Email" name="email" value={profile.email} onChange={handleProfileChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Specialty" name="specialty" value={profile.specialty} onChange={handleProfileChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
        </Grid>
      </Paper>

      {/* Communication Preferences */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Communication Preferences</Typography>
        <Divider sx={{ mb: 2 }} />
        <FormGroup row>
          <FormControlLabel control={<Checkbox checked={commPrefs.email} onChange={handleCommPrefChange} name="email" />} label="Email" />
          <FormControlLabel control={<Checkbox checked={commPrefs.sms} onChange={handleCommPrefChange} name="sms" />} label="SMS" />
          <FormControlLabel control={<Checkbox checked={commPrefs.push} onChange={handleCommPrefChange} name="push" />} label="Push Notifications" />
        </FormGroup>
      </Paper>

      {/* Language & Timezone */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Language & Timezone</Typography>
        <Divider sx={{ mb: 2 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Preferred Language</InputLabel>
              <Select
                value={language}
                label="Preferred Language"
                onChange={handleLanguageChange}
              >
                {languageOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Timezone</InputLabel>
              <Select
                value={timezone}
                label="Timezone"
                onChange={handleTimezoneChange}
              >
                {timezoneOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Support Contact */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Technical Support</Typography>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="body1" gutterBottom>
          For technical assistance or questions about the platform, please contact:
        </Typography>
        <Typography variant="body1" gutterBottom>
          Email: support@medical-ai-platform.com
        </Typography>
        <Typography variant="body1" gutterBottom>
          Phone: +1 (555) 123-4567
        </Typography>
      </Paper>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialogOpen(true)}
        >
          Delete Account
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <CircularProgress size={24} /> : 'Save Changes'}
        </Button>
      </Box>

      {/* Delete Account Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Your Account?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This action cannot be undone. All your data will be permanently deleted.
            Are you sure you want to proceed?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success/Error Snackbar */}
      <Snackbar open={!!success || !!error} autoHideDuration={6000}>
        <MuiAlert severity={error ? "error" : "success"} sx={{ width: '100%' }}>
          {error || success}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default Settings; 