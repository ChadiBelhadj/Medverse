import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Divider, Switch, FormControlLabel, FormGroup, Checkbox, Select, MenuItem, InputLabel, FormControl, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Tooltip, Grid, Snackbar, CircularProgress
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
  const [profile, setProfile] = useState({ firstName: '', lastName: '', email: '' });
  const [commPrefs, setCommPrefs] = useState({ email: true, sms: false, push: true });
  const [language, setLanguage] = useState('en');
  const [timezone, setTimezone] = useState('UTC');
  const [emergency, setEmergency] = useState({ name: '', relation: '', phone: '' });

  // Fetch patient data on mount
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_BASE}/patients/${user.id}`);
        const data = res.data;
        // Split name into first/last if possible
        const [firstName, ...lastArr] = (data.name || '').split(' ');
        setProfile({
          firstName: firstName || '',
          lastName: lastArr.join(' ') || '',
          email: data.email || '',
        });
        setCommPrefs({
          email: data.comm_email ?? true,
          sms: data.comm_sms ?? false,
          push: data.comm_push ?? true,
        });
        setLanguage(data.preferred_language || 'en');
        setTimezone(data.timezone || 'UTC');
        setEmergency({
          name: data.emergency_contact_name || '',
          relation: data.emergency_contact_relation || '',
          phone: data.emergency_contact_phone || '',
        });
      } catch (err) {
        
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Handlers
  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  const handleCommPrefChange = (e) => {
    setCommPrefs({ ...commPrefs, [e.target.name]: e.target.checked });
  };
  const handleLanguageChange = (e) => setLanguage(e.target.value);
  const handleTimezoneChange = (e) => setTimezone(e.target.value);
  const handleEmergencyChange = (e) => {
    setEmergency({ ...emergency, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      // Compose the patient update payload
      const payload = {
        name: `${profile.firstName} ${profile.lastName}`.trim(),
        email: profile.email,
        comm_email: commPrefs.email,
        comm_sms: commPrefs.sms,
        comm_push: commPrefs.push,
        preferred_language: language,
        timezone,
        emergency_contact_name: emergency.name,
        emergency_contact_relation: emergency.relation,
        emergency_contact_phone: emergency.phone,
      };
      await axios.put(`${API_BASE}/patients/${user.id}`, payload);
      setSuccess('Settings saved successfully!');
    } catch (err) {
      setError('Failed to save settings.');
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
      await axios.delete(`${API_BASE}/patients/${user.id}`);
      setSuccess('Account deleted.');
      setTimeout(() => {
        logout();
        navigate('/');
      }, 1200);
    } catch (err) {
      setError('Failed to delete account.');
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
              <Select value={language} label="Preferred Language" onChange={handleLanguageChange}>
                {languageOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Timezone</InputLabel>
              <Select value={timezone} label="Timezone" onChange={handleTimezoneChange}>
                {timezoneOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Used for appointment reminders and notifications.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Emergency Contact */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Emergency Contact</Typography>
        <Divider sx={{ mb: 2 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField label="Name" name="name" value={emergency.name} onChange={handleEmergencyChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Relation" name="relation" value={emergency.relation} onChange={handleEmergencyChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Phone Number" name="phone" value={emergency.phone} onChange={handleEmergencyChange} fullWidth sx={{ mb: 2 }} />
          </Grid>
        </Grid>
      </Paper>

      {/* Account Deletion */}
      <Paper sx={{ p: 3, mb: 4, border: '1px solid #f44336' }} elevation={1}>
        <Typography variant="h6" gutterBottom color="error">Account Deletion</Typography>
        <Divider sx={{ mb: 2, bgcolor: 'error.main' }} />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Deleting your account is irreversible. All your data will be permanently removed. Please proceed with caution.
        </Typography>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialogOpen(true)}
        >
          Delete My Account
        </Button>
      </Paper>

      {/* Contact Support */}
      <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
        <Typography variant="h6" gutterBottom>Contact Support</Typography>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          If you have any issues or need help, please contact our support team.
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          href="mailto:support@example.com"
          target="_blank"
        >
          Email Support
        </Button>
      </Paper>

      {/* Save Button */}
      <Box sx={{ textAlign: 'right' }}>
        <Button variant="contained" color="primary" size="large" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save All Settings'}
        </Button>
      </Box>

      {/* Account Deletion Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Account Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete your account? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings; 