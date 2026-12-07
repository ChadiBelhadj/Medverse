import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Divider,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  useTheme,
  alpha,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Link,
  Drawer,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search,
  Science,
  Biotech,
  FileDownload,
  Favorite,
  FilterList,
  Blood,
  Medication,
  Monitor,
  LocalHospital,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Warning,
  Bloodtype,
  Assessment,
  Close,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const LabResults = () => {
  const [labResults, setLabResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [filteredResults, setFilteredResults] = useState([]);
  const [openFilterDrawer, setOpenFilterDrawer] = useState(false);
  const [filterValues, setFilterValues] = useState({
    date: '',
    type: '',
    status: '',
    doctor: '',
  });
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // Simulate fetching lab results
    const fetchLabResults = async () => {
      try {
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        const mockLabResults = [
          {
            id: 1,
            type: 'Complete Blood Count',
            date: '2024-05-15',
            status: 'normal',
            doctor: 'Dr. Smith',
            category: 'blood',
            report: 'https://example.com/report1.pdf',
            results: [
              { name: 'WBC', value: '7.5', unit: '× 10³/μL', range: '4.5-11.0', status: 'normal' },
              { name: 'RBC', value: '5.2', unit: '× 10⁶/μL', range: '4.5-5.9', status: 'normal' },
              { name: 'Hemoglobin', value: '14.2', unit: 'g/dL', range: '13.5-17.5', status: 'normal' },
              { name: 'Hematocrit', value: '42', unit: '%', range: '41-50', status: 'normal' },
              { name: 'Platelets', value: '250', unit: '× 10³/μL', range: '150-450', status: 'normal' },
            ]
          },
          {
            id: 2,
            type: 'Lipid Panel',
            date: '2024-04-10',
            status: 'abnormal',
            doctor: 'Dr. Johnson',
            category: 'blood',
            report: 'https://example.com/report2.pdf',
            results: [
              { name: 'Total Cholesterol', value: '230', unit: 'mg/dL', range: '<200', status: 'high' },
              { name: 'HDL Cholesterol', value: '45', unit: 'mg/dL', range: '>40', status: 'normal' },
              { name: 'LDL Cholesterol', value: '150', unit: 'mg/dL', range: '<130', status: 'high' },
              { name: 'Triglycerides', value: '180', unit: 'mg/dL', range: '<150', status: 'high' },
            ]
          },
          {
            id: 3,
            type: 'Comprehensive Metabolic Panel',
            date: '2024-03-22',
            status: 'normal',
            doctor: 'Dr. Lee',
            category: 'blood',
            report: 'https://example.com/report3.pdf',
            results: [
              { name: 'Glucose', value: '95', unit: 'mg/dL', range: '70-99', status: 'normal' },
              { name: 'Calcium', value: '9.5', unit: 'mg/dL', range: '8.5-10.5', status: 'normal' },
              { name: 'Sodium', value: '140', unit: 'mmol/L', range: '135-145', status: 'normal' },
              { name: 'Potassium', value: '4.0', unit: 'mmol/L', range: '3.5-5.0', status: 'normal' },
              { name: 'CO2', value: '24', unit: 'mmol/L', range: '23-29', status: 'normal' },
              { name: 'Chloride', value: '102', unit: 'mmol/L', range: '96-106', status: 'normal' },
              { name: 'BUN', value: '15', unit: 'mg/dL', range: '7-20', status: 'normal' },
              { name: 'Creatinine', value: '0.9', unit: 'mg/dL', range: '0.6-1.2', status: 'normal' },
              { name: 'Albumin', value: '4.0', unit: 'g/dL', range: '3.4-5.4', status: 'normal' },
            ]
          },
          {
            id: 4,
            type: 'Urinalysis',
            date: '2024-02-15',
            status: 'normal',
            doctor: 'Dr. Williams',
            category: 'urine',
            report: 'https://example.com/report4.pdf',
            results: [
              { name: 'Color', value: 'Yellow', unit: '', range: 'Yellow', status: 'normal' },
              { name: 'Clarity', value: 'Clear', unit: '', range: 'Clear', status: 'normal' },
              { name: 'Specific Gravity', value: '1.010', unit: '', range: '1.005-1.030', status: 'normal' },
              { name: 'pH', value: '6.0', unit: '', range: '5.0-8.0', status: 'normal' },
              { name: 'Protein', value: 'Negative', unit: '', range: 'Negative', status: 'normal' },
              { name: 'Glucose', value: 'Negative', unit: '', range: 'Negative', status: 'normal' },
              { name: 'Ketones', value: 'Negative', unit: '', range: 'Negative', status: 'normal' },
              { name: 'Blood', value: 'Negative', unit: '', range: 'Negative', status: 'normal' },
            ]
          },
          {
            id: 5,
            type: 'Vitamin D Test',
            date: '2024-01-05',
            status: 'abnormal',
            doctor: 'Dr. Brown',
            category: 'blood',
            report: 'https://example.com/report5.pdf',
            results: [
              { name: 'Vitamin D, 25-Hydroxy', value: '18', unit: 'ng/mL', range: '30-100', status: 'low' },
            ]
          },
        ];
        
        setLabResults(mockLabResults);
        setFilteredResults(mockLabResults);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching lab results:', error);
        setLoading(false);
      }
    };

    fetchLabResults();
  }, []);

  useEffect(() => {
    // Filter results based on search query and tab value
    const filtered = labResults.filter(result => {
      const matchesSearch = 
        result.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.doctor.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTab = tabValue === 0 || 
        (tabValue === 1 && result.status === 'normal') ||
        (tabValue === 2 && result.status === 'abnormal');
      
      return matchesSearch && matchesTab;
    });
    
    setFilteredResults(filtered);
  }, [searchQuery, tabValue, labResults]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'normal':
        return <CheckCircle fontSize="small" sx={{ color: theme.palette.success.main }} />;
      case 'abnormal':
        return <Warning fontSize="small" sx={{ color: theme.palette.warning.main }} />;
      case 'high':
        return <TrendingUp fontSize="small" sx={{ color: theme.palette.error.main }} />;
      case 'low':
        return <TrendingDown fontSize="small" sx={{ color: theme.palette.info.main }} />;
      default:
        return null;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'blood':
        return <Bloodtype sx={{ color: theme.palette.error.main }} />;
      case 'urine':
        return <Science sx={{ color: theme.palette.warning.main }} />;
      case 'imaging':
        return <Monitor sx={{ color: theme.palette.info.main }} />;
      default:
        return <Assessment sx={{ color: theme.palette.primary.main }} />;
    }
  };

  const handleFilterChange = (field, value) => {
    setFilterValues(prev => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilterValues({ date: '', type: '', status: '', doctor: '' });
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '60vh' 
      }}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your lab results...
        </Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Lab Results
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage your laboratory test results
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          placeholder="Search by test type or doctor"
          value={searchQuery}
          onChange={handleSearchChange}
          sx={{ width: { xs: '100%', sm: '350px' } }}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="outlined"
          startIcon={<FilterList />}
          sx={{ borderRadius: 2, display: { xs: 'none', sm: 'flex' } }}
          onClick={() => setOpenFilterDrawer(true)}
        >
          Filter
        </Button>
      </Box>

      <Drawer
        anchor="right"
        open={openFilterDrawer}
        onClose={() => setOpenFilterDrawer(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 350 }, p: 3, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1 }}>
            Filter Results
          </Typography>
          <IconButton onClick={() => setOpenFilterDrawer(false)}>
            <Close />
          </IconButton>
        </Box>
        <Divider sx={{ mb: 2 }} />
        <Stack spacing={3}>
          <TextField
            label="Date"
            type="date"
            value={filterValues.date}
            onChange={e => handleFilterChange('date', e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel>Type</InputLabel>
            <Select
              value={filterValues.type}
              label="Type"
              onChange={e => handleFilterChange('type', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="blood">Blood Test</MenuItem>
              <MenuItem value="xray">X-ray</MenuItem>
              <MenuItem value="urine">Urine Test</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={filterValues.status}
              label="Status"
              onChange={e => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="normal">Normal</MenuItem>
              <MenuItem value="review">Review Needed</MenuItem>
              <MenuItem value="critical">Critical</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Doctor</InputLabel>
            <Select
              value={filterValues.doctor}
              label="Doctor"
              onChange={e => handleFilterChange('doctor', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="smith">Dr. Smith</MenuItem>
              <MenuItem value="johnson">Dr. Johnson</MenuItem>
              <MenuItem value="lee">Dr. Lee</MenuItem>
            </Select>
          </FormControl>
        </Stack>
        <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
          <Button variant="contained" color="primary" fullWidth onClick={() => setOpenFilterDrawer(false)}>
            Apply
          </Button>
          <Button variant="outlined" color="secondary" fullWidth onClick={handleResetFilters}>
            Reset
          </Button>
        </Stack>
      </Drawer>

      <Card sx={{ 
        borderRadius: 3, 
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        overflow: 'hidden',
      }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="lab results tabs">
            <Tab label="All Results" />
            <Tab label="Normal" />
            <Tab label="Abnormal" />
          </Tabs>
        </Box>
        
        <CardContent sx={{ p: 3 }}>
          {filteredResults.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Science sx={{ fontSize: 60, color: alpha('#000', 0.1), mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No lab results found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {searchQuery 
                  ? 'Try adjusting your search query' 
                  : 'Your lab results will appear here when available'
                }
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredResults.map((result) => (
                <Grid item xs={12} key={result.id}>
                  <Card 
                    variant="outlined" 
                    sx={{ 
                      borderRadius: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={8}>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            <Avatar 
                              sx={{ 
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                width: 48, 
                                height: 48, 
                                mr: 2 
                              }}
                            >
                              {getCategoryIcon(result.category)}
                            </Avatar>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography variant="h6" fontWeight="medium">
                                  {result.type}
                                </Typography>
                                <Chip 
                                  size="small" 
                                  icon={getStatusIcon(result.status)}
                                  label={result.status === 'normal' ? 'Normal' : 'Review Needed'} 
                                  color={result.status === 'normal' ? 'success' : 'warning'} 
                                  sx={{ ml: 1, fontWeight: 'medium' }} 
                                />
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
                                  Date: {result.date}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Ordered by: {result.doctor}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                          {/* Les boutons Download et View Details ont été supprimés */}
                        </Grid>
                      </Grid>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        Key Results:
                      </Typography>
                      
                      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mt: 1 }}>
                        <Table sx={{ minWidth: 650 }} aria-label="lab results table">
                          <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Test</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Result</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Unit</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Reference Range</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {result.results.map((item, index) => (
                              <TableRow
                                key={index}
                                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                              >
                                <TableCell component="th" scope="row">
                                  {item.name}
                                </TableCell>
                                <TableCell>{item.value}</TableCell>
                                <TableCell>{item.unit}</TableCell>
                                <TableCell>{item.range}</TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {getStatusIcon(item.status)}
                                    <Typography 
                                      variant="body2" 
                                      sx={{ 
                                        ml: 0.5,
                                        color: 
                                          item.status === 'normal' ? theme.palette.success.main :
                                          item.status === 'high' ? theme.palette.error.main :
                                          item.status === 'low' ? theme.palette.info.main :
                                          theme.palette.warning.main
                                      }}
                                    >
                                      {item.status === 'normal' ? 'Normal' : 
                                       item.status === 'high' ? 'High' : 
                                       item.status === 'low' ? 'Low' : 'Abnormal'}
                                    </Typography>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default LabResults; 