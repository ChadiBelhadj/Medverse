import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  useTheme,
  LinearProgress,
  Tab,
  Tabs,
  Alert,
  Chip,
  CardMedia,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  IconButton,
  useMediaQuery,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
  AlertTitle,
  Snackbar,
} from '@mui/material';
import { styled, keyframes, alpha } from '@mui/material/styles';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import DownloadIcon from '@mui/icons-material/Download';
import ArticleIcon from '@mui/icons-material/Article';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import ScienceIcon from '@mui/icons-material/Science';
import InsightsIcon from '@mui/icons-material/Insights';
import VerifiedIcon from '@mui/icons-material/Verified';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import InfoIcon from '@mui/icons-material/Info';
import PrintIcon from '@mui/icons-material/Print';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DoneIcon from '@mui/icons-material/Done';
import WarningIcon from '@mui/icons-material/Warning';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import {
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip as ChartTooltip, 
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Bar, Pie, Line, Radar } from 'react-chartjs-2';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useAuth } from '../../contexts/AuthContext';
import { 
  saveReport, 
  getPatientReports, 
  generatePdfReport, 
  TestResult, 
  Visualization 
} from '../../services/reportService';
import { useReports } from '../../hooks/useReports';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler
);

// Styled component for upload section
const UploadPane = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  boxShadow: '0 6px 16px rgba(0, 0, 0, 0.12)',
  borderRadius: theme.shape.borderRadius,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  background: alpha(theme.palette.background.paper, 0.7),
  backdropFilter: 'blur(8px)',
}));

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Sample OCR text for demonstration
const SAMPLE_OCR_TEXT = `Patient: John Doe
Date of Birth: 01/15/1980
Blood Glucose: 126 mg/dL
Blood Pressure: 140/85 mmHg
BMI: 28.5
Family History: Positive for diabetes
Physical Activity: Low
Diet: High carbohydrate intake`;

// Function to generate sample visualizations for testing
const generateSampleVisualizations = (): Visualization[] => {
  return [
    {
      type: 'bar',
      title: 'Risk Factors Analysis',
      data: {
        labels: ['Glucose', 'BMI', 'Blood Pressure', 'Age', 'Family History'],
        datasets: [
          {
            label: 'Risk Level',
            data: [75, 60, 50, 40, 80],
            backgroundColor: [
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(153, 102, 255, 0.6)',
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)',
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
          },
        },
        plugins: {
          title: {
            display: true,
            text: 'Risk Factors Analysis',
          },
        },
      },
    },
    {
      type: 'radar',
      title: 'Health Metrics Comparison',
      data: {
        labels: ['Glucose', 'Blood Pressure', 'BMI', 'Insulin', 'Age Risk'],
        datasets: [
          {
            label: 'Patient Values',
            data: [65, 70, 80, 45, 60],
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 2,
          },
          {
            label: 'Healthy Range',
            data: [50, 50, 50, 50, 50],
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 2,
          },
        ],
      },
      options: {
        elements: {
          line: {
            tension: 0.1,
          },
        },
        scales: {
          r: {
            angleLines: {
              display: true,
            },
            suggestedMin: 0,
            suggestedMax: 100,
          },
        },
      },
    },
    {
      type: 'doughnut',
      title: 'Risk Assessment',
      data: {
        labels: ['Low Risk', 'Medium Risk', 'High Risk'],
        datasets: [
          {
            data: [20, 30, 50],
            backgroundColor: [
              'rgba(75, 192, 192, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(255, 99, 132, 0.6)',
            ],
            borderColor: [
              'rgba(75, 192, 192, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(255, 99, 132, 1)',
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        plugins: {
          legend: {
            position: 'bottom',
          },
        },
      },
    },
  ];
};

const AIAnalysis = () => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<TestResult | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([
    'Diabetes Analysis', 
    'Anemia Detection', 
    'Heart Failure Risk', 
    'Liver Disease', 
    'Thyroid Disorders'
  ]);
  const [selectedModel, setSelectedModel] = useState<string>('Diabetes Analysis');
  const [openDialog, setOpenDialog] = useState(false);
  const [patientNotes, setPatientNotes] = useState('');
  const [extractedText, setExtractedText] = useState<string | null>(SAMPLE_OCR_TEXT);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportURL, setReportURL] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [openNotification, setOpenNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'warning' | 'info'>('success');
  const [visualizations, setVisualizations] = useState<Visualization[]>([]);
  const { user } = useAuth();
  const { reports, loading: reportsLoading, error: reportsError, saveReportToDb, generatePdf } = useReports();

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Use reports from the hook instead of local state
  useEffect(() => {
    // Generate visualizations for demo
    setVisualizations(generateSampleVisualizations());
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview for supported file types
      if (file.type.startsWith('image/')) {
        setPreview(URL.createObjectURL(file));
      } else {
        setPreview(null);
      }
      setAnalysisResult(null);
      setActiveStep(1);
      
      // Begin analysis
      handleAnalyzeFile(file);
    }
  };

  const handleAnalyzeFile = (file: File) => {
    setOpenNotification(false);
    // Simulate AI analysis with timeout
    setTimeout(() => {
      // Create mock data based on selected model
      let mockResult: TestResult;
      
      switch(selectedModel) {
        case 'Diabetes Analysis':
          mockResult = {
            diagnosis: 'Low Risk for Diabetes',
            confidence: 92,
            details: 'Based on the analysis of your test results, you have a low risk of developing diabetes. Your glucose levels are within normal range.',
            recommendations: 'Continue healthy lifestyle with balanced diet and regular exercise. Follow up with routine screening in 12 months.',
            date: new Date().toISOString().split('T')[0],
            testType: 'Diabetes Analysis',
            prediction: 0,
            probability: 0.92,
            findings: [
              'Blood glucose within normal range (85 mg/dL)',
              'Healthy BMI (23.5)',
              'Normal insulin sensitivity',
              'No indicators of pre-diabetic condition'
            ],
            visualizations: generateSampleVisualizations()
          };
          break;
          
        case 'Anemia Detection':
          mockResult = {
            diagnosis: 'No Anemia Detected',
            confidence: 95,
            details: 'Analysis of your blood test indicates normal hemoglobin levels. No signs of anemia detected.',
            recommendations: 'Continue with balanced diet rich in iron. No further testing required at this time.',
            date: new Date().toISOString().split('T')[0],
            testType: 'Anemia Detection',
            prediction: 0,
            probability: 0.95,
            findings: [
              'Normal hemoglobin levels (13.8 g/dL)',
              'Healthy red blood cell count',
              'Iron levels within normal range'
            ]
          };
          break;
          
        case 'Heart Failure Risk':
          mockResult = {
            diagnosis: 'Low Cardiac Risk',
            confidence: 94,
            details: 'Cardiac risk assessment shows low risk for heart failure. All cardiac parameters are normal.',
            recommendations: 'Maintain heart-healthy lifestyle. Continue regular cardiovascular checkups.',
            date: new Date().toISOString().split('T')[0],
            testType: 'Heart Failure Risk',
            prediction: 0,
            probability: 0.94,
            findings: [
              'Normal blood pressure (120/80 mmHg)',
              'Healthy cholesterol levels',
              'Regular heart rhythm',
              'Good ejection fraction'
            ]
          };
          break;
          
        case 'Liver Disease':
          mockResult = {
            diagnosis: 'Healthy Liver Function',
            confidence: 93,
            details: 'Analysis indicates normal liver function with all enzyme levels within healthy range.',
            recommendations: 'Maintain healthy lifestyle with limited alcohol consumption. No further liver testing needed at this time.',
            date: new Date().toISOString().split('T')[0],
            testType: 'Liver Disease',
            prediction: 0,
            probability: 0.93,
            findings: [
              'ALT levels normal (25 U/L)',
              'AST levels normal (22 U/L)',
              'Normal bilirubin levels',
              'No indicators of liver inflammation'
            ]
          };
          break;
          
        case 'Thyroid Disorders':
          mockResult = {
            diagnosis: 'Normal Thyroid Function',
            confidence: 96,
            details: 'Thyroid function test analysis shows all parameters within normal range.',
            recommendations: 'No specific action needed. Continue routine health checkups.',
            date: new Date().toISOString().split('T')[0],
            testType: 'Thyroid Disorders',
            prediction: 0,
            probability: 0.96,
            findings: [
              'TSH within normal range (2.4 mIU/L)',
              'Normal T3 and T4 levels',
              'No signs of hypothyroidism or hyperthyroidism'
            ],
            thyroidType: 'Normal'
          };
          break;
          
        default:
          mockResult = {
            diagnosis: 'Analysis Complete',
            confidence: 90,
            details: 'Analysis of your test results shows all parameters within normal range.',
        recommendations: 'Continue regular health monitoring. Follow up as per your usual schedule.',
        date: new Date().toISOString().split('T')[0],
            testType: selectedModel,
            prediction: 0,
            probability: 0.9
          };
      }
      
      setAnalysisResult(mockResult);
      setVisualizations(mockResult.visualizations || generateSampleVisualizations());
      setActiveStep(2);
    }, 3000);
  };

  const handleOpenSaveDialog = () => {
    setOpenDialog(true);
  };

  const handleSaveAnalysis = async () => {
    if (!analysisResult) {
      setNotificationMessage('No analysis results to save');
      setNotificationType('error');
      setOpenNotification(true);
      return;
    }

    try {
      // Save report to MongoDB using our hook
      const savedReport = await saveReportToDb(
        analysisResult,
        selectedFile,
        patientNotes
      );
      
      // Update the analysis result with the saved data (which now includes an ID)
      setAnalysisResult(savedReport);
      
      // On successful save
      setNotificationMessage('Report saved successfully to your medical records!');
      setNotificationType('success');
      setOpenNotification(true);
      setOpenDialog(false);
      
      // Reset form after successful save
      setTimeout(() => {
        setActiveStep(3);
      }, 1000);
    } catch (err: any) {
      setNotificationMessage(err.message || 'Failed to save report. Please try again.');
      setNotificationType('error');
      setOpenNotification(true);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setAnalysisResult(null);
    setPatientNotes('');
    setExtractedText(null);
    setReportURL(null);
    setActiveStep(0);
  };

  const handleCopyOcr = () => {
    if (extractedText) {
      navigator.clipboard.writeText(extractedText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      
      setNotificationMessage('Text copied to clipboard');
      setNotificationType('success');
      setOpenNotification(true);
    }
  };

  const handleGenerateReport = async () => {
    if (!analysisResult) return;
    
    setGeneratingReport(true);
    
    try {
      let reportId: string;
      
      // Check if the report has an ID (was saved to MongoDB)
      if (!analysisResult.id) {
        // If not saved yet, save it first
        const savedReport = await saveReportToDb(
          analysisResult,
          selectedFile,
          patientNotes
        );
        
        // Update the analysis result with the saved data (including ID)
        setAnalysisResult(savedReport);
        reportId = savedReport.id!;
      } else {
        // If already saved, use its ID
        reportId = analysisResult.id;
      }
      
      // Generate PDF using the saved report ID
      const pdfUrl = await generatePdf(reportId);
      setReportURL(pdfUrl);
      
      setNotificationMessage('Medical report generated successfully!');
      setNotificationType('success');
      setOpenNotification(true);
    } catch (err: any) {
      setNotificationMessage(err.message || 'Failed to generate report. Please try again.');
      setNotificationType('error');
      setOpenNotification(true);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleDownloadReport = () => {
    if (reportURL) {
      const link = document.createElement('a');
      link.href = reportURL;
      link.download = `medical-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setNotificationMessage('Report download started');
      setNotificationType('info');
      setOpenNotification(true);
    }
  };

  const handleCloseNotification = () => {
    setOpenNotification(false);
  };

  const handleModelChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setSelectedModel(event.target.value as string);
  };

  const renderVisualization = (viz: Visualization) => {
    const commonProps = {
      options: viz.options,
      height: 300,
    };

    switch (viz.type) {
      case 'bar':
        return <Bar data={viz.data} {...commonProps} />;
      case 'pie':
      case 'doughnut':
        return <Pie data={viz.data} {...commonProps} />;
      case 'line':
        return <Line data={viz.data} {...commonProps} />;
      case 'radar':
        return <Radar data={viz.data} {...commonProps} />;
      default:
        return <Typography color="error">Unsupported visualization type: {viz.type}</Typography>;
    }
  };
  
  const steps = ['Upload Test File', 'AI Analysis', 'Review Results', 'Complete'];

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Paper sx={{ 
            p: 4, 
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <ScienceIcon sx={{ fontSize: 60, color: theme.palette.primary.main, mb: 2 }} />
              <Typography variant="h5" fontWeight="medium" gutterBottom>
                Upload Your Test File
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Upload your medical test file for AI analysis. We support various formats including images and PDFs.
              </Typography>
            </Box>
            
            <Box sx={{ mb: 4 }}>
              <FormControl fullWidth variant="outlined" sx={{ mb: 3 }}>
                <InputLabel id="model-select-label">Select Analysis Type</InputLabel>
                <Select
                  labelId="model-select-label"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value as string)}
                  label="Select Analysis Type"
                >
                  {availableModels.map((model) => (
                    <MenuItem key={model} value={model}>
                      {model}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Box
              sx={{
                border: `2px dashed ${theme.palette.divider}`,
                borderRadius: 2,
                p: 5,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s',
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            >
              <input
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                id="file-upload"
                type="file"
                onChange={handleFileUpload}
              />
              <label htmlFor="file-upload">
                <Button
                  component="span"
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  size="large"
                  sx={{ px: 3, py: 1.2, borderRadius: 2 }}
                >
                  Upload File
                </Button>
              </label>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Supported formats: JPG, PNG, PDF
              </Typography>
            </Box>

            {reports.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Recent Test Reports
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  {reports.slice(0, 2).map((report) => (
                    <Grid item xs={12} sm={6} key={report.id}>
                      <Card variant="outlined" sx={{ borderRadius: 2 }}>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {report.testType}
                            </Typography>
                            <Chip 
                              label="AI Analyzed" 
                              size="small" 
                              color="primary" 
                              sx={{ height: 24 }}
                            />
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {report.date}
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <Typography variant="body2">
                            <strong>Result:</strong> {report.diagnosis}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                            <IconButton size="small">
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Paper>
        );
      
      case 1:
        return (
          <Paper sx={{ 
            p: 4, 
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography variant="h5" fontWeight="medium" gutterBottom>
                Analyzing Your Test
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Our AI is analyzing your uploaded file to generate detailed insights.
              </Typography>
            </Box>
            
            {selectedFile && (
              <Box sx={{ mb: 4 }}>
                <Card sx={{ borderRadius: 2, overflow: 'hidden' }}>
                  {preview ? (
                    <CardMedia
                      component="img"
                      height="300"
                      image={preview}
                      alt="Test file preview"
                      sx={{ objectFit: 'contain', bgcolor: '#f5f5f5' }}
                    />
                  ) : (
                    <CardContent sx={{ display: 'flex', alignItems: 'center', height: 200, justifyContent: 'center' }}>
                      <Box textAlign="center">
                        <ScienceIcon sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                        <Typography>
                          {selectedFile.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {(selectedFile.size / 1024).toFixed(2)} KB
                        </Typography>
                      </Box>
                    </CardContent>
                  )}
                </Card>
              </Box>
            )}
            
            <Box sx={{ display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
              <CircularProgress size={60} thickness={4} />
              <Typography variant="body1" sx={{ mt: 2 }}>
                Processing...
              </Typography>
            </Box>
          </Paper>
        );
      
      case 2:
        return (
          <Paper sx={{ 
            p: 4, 
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          }}>
            <Box sx={{ mb: 3 }}>
            <Typography variant="h5" fontWeight="medium" gutterBottom>
              AI Analysis Results
            </Typography>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange} 
                aria-label="analysis tabs"
                sx={{ borderBottom: 1, borderColor: 'divider' }}
              >
                <Tab label="Summary" icon={<InsightsIcon />} iconPosition="start" />
                <Tab label="Details" icon={<AssessmentIcon />} iconPosition="start" />
                <Tab label="Visualizations" icon={<AnalyticsIcon />} iconPosition="start" />
                <Tab label="Extracted Data" icon={<TextSnippetIcon />} iconPosition="start" />
              </Tabs>
            </Box>
            
            <TabPanel value={tabValue} index={0}>
            <Grid container spacing={3}>
                <Grid item xs={12} md={5}>
                <Box sx={{ mb: 3 }}>
                  <Card sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    {preview ? (
                      <CardMedia
                        component="img"
                        height="250"
                        image={preview}
                        alt="Test file preview"
                        sx={{ objectFit: 'contain', bgcolor: '#f5f5f5' }}
                      />
                    ) : (
                      <CardContent sx={{ display: 'flex', alignItems: 'center', height: 150, justifyContent: 'center' }}>
                        <Box textAlign="center">
                          <ScienceIcon sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                          <Typography>{selectedFile?.name}</Typography>
                        </Box>
                      </CardContent>
                    )}
                  </Card>
                </Box>
                
                {selectedFile && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>File Information</Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Name:</Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography variant="body2">{selectedFile.name}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Type:</Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography variant="body2">{selectedFile.type || 'Unknown'}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Size:</Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography variant="body2">{(selectedFile.size / 1024).toFixed(2)} KB</Typography>
                      </Grid>
                    </Grid>
                  </Box>
                )}
              </Grid>
              
                <Grid item xs={12} md={7}>
                {analysisResult && (
                  <Card elevation={0} sx={{ 
                    borderRadius: 2, 
                    border: `1px solid ${theme.palette.divider}`,
                    mb: 3 
                  }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" fontWeight="medium">
                            {analysisResult.diagnosis}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Analyzed on {analysisResult.date}
                          </Typography>
                        </Box>
                        <Chip 
                          label={`${analysisResult.confidence}% Confidence`} 
                          color="primary" 
                          sx={{ fontWeight: 'medium' }}
                        />
                      </Box>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle2" gutterBottom>
                        Details:
                      </Typography>
                      <Typography variant="body2" paragraph sx={{ mb: 2 }}>
                        {analysisResult.details}
                      </Typography>
                      
                      <Typography variant="subtitle2" gutterBottom>
                        Recommendations:
                      </Typography>
                      <Typography variant="body2" paragraph>
                        {analysisResult.recommendations}
                      </Typography>
                    </CardContent>
                  </Card>
                )}
                
                  <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  onClick={handleOpenSaveDialog}
                  sx={{ py: 1.5, borderRadius: 2 }}
                >
                  Save to My Records
                </Button>
                
                    <Button
                      variant="contained"
                      color="secondary"
                      fullWidth
                      onClick={handleGenerateReport}
                      startIcon={generatingReport ? <CircularProgress size={20} color="inherit" /> : <ArticleIcon />}
                      disabled={generatingReport}
                      sx={{ py: 1.5, borderRadius: 2 }}
                    >
                      Generate Report
                    </Button>
                  </Stack>
                  
                  {reportURL && (
                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                      onClick={handleDownloadReport}
                      startIcon={<DownloadIcon />}
                  sx={{ mt: 2, py: 1.5, borderRadius: 2 }}
                    >
                      Download Report
                    </Button>
                  )}
                  
                  <Button
                    variant="text"
                    color="inherit"
                    fullWidth
                    onClick={handleReset}
                    sx={{ mt: 2, py: 1, borderRadius: 2 }}
                >
                  Start Over
                </Button>
              </Grid>
            </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              {analysisResult && (
                <Box>
                  <Paper variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <MedicalServicesIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6">Medical Findings</Typography>
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    
                    {analysisResult.findings && analysisResult.findings.length > 0 ? (
                      <List>
                        {analysisResult.findings.map((finding, index) => (
                          <ListItem key={index} sx={{ py: 0.5 }}>
                            <ListItemIcon>
                              <FiberManualRecordIcon sx={{ fontSize: 10, color: 'primary.main' }} />
                            </ListItemIcon>
                            <ListItemText primary={finding} />
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No specific findings to display
                      </Typography>
                    )}
                  </Paper>
                  
                  <Paper variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <HealthAndSafetyIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6">Analysis Details</Typography>
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="body2" color="text.secondary">Test Type:</Typography>
                        <Typography variant="body1" fontWeight="medium">{analysisResult.testType}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="body2" color="text.secondary">Analysis Date:</Typography>
                        <Typography variant="body1">{analysisResult.date}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="body2" color="text.secondary">Confidence Score:</Typography>
                        <Typography variant="body1">{analysisResult.confidence}%</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 1 }} />
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Diagnosis:</Typography>
                        <Typography variant="body1">{analysisResult.diagnosis}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Details:</Typography>
                        <Typography variant="body1">{analysisResult.details}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Recommendations:</Typography>
                        <Typography variant="body1">{analysisResult.recommendations}</Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Box>
              )}
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={3}>
                {visualizations.map((viz, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Paper 
                      elevation={0} 
                      variant="outlined" 
                      sx={{ 
                        p: 2, 
                        borderRadius: 2, 
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                        {viz.title}
                      </Typography>
                      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {renderVisualization(viz)}
                      </Box>
                    </Paper>
                  </Grid>
                ))}
                
                {visualizations.length === 0 && (
                  <Grid item xs={12}>
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        No visualizations available for this analysis
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={3}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Extracted Medical Data</Typography>
                  <Button 
                    startIcon={isCopied ? <DoneIcon /> : <ContentCopyIcon />}
                    onClick={handleCopyOcr}
                    variant="outlined"
                    size="small"
                  >
                    {isCopied ? 'Copied!' : 'Copy Text'}
                  </Button>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {extractedText ? (
                  <Box 
                    sx={{ 
                      p: 2, 
                      bgcolor: 'background.default', 
                      borderRadius: 1,
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {extractedText}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No text could be extracted from the uploaded file
                  </Typography>
                )}
              </Paper>
            </TabPanel>
          </Paper>
        );
      
      case 3:
        return (
          <Paper sx={{ 
            p: 4, 
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            textAlign: 'center' 
          }}>
            <Box sx={{ mb: 3 }}>
              <Avatar sx={{ 
                bgcolor: theme.palette.success.main, 
                width: 80, 
                height: 80, 
                mx: 'auto', 
                mb: 2 
              }}>
                <CheckCircleIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" fontWeight="medium" gutterBottom>
                Analysis Complete & Saved!
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Your test results have been analyzed and saved to your medical records.
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button
                variant="contained"
                onClick={handleReset}
                sx={{ px: 4, py: 1.5, borderRadius: 2, mr: 2 }}
              >
                Analyze Another Test
              </Button>
              <Button
                variant="outlined"
                onClick={() => window.location.href = '/patient'}
                sx={{ px: 4, py: 1.5, borderRadius: 2 }}
              >
                Return to Dashboard
              </Button>
            </Box>
          </Paper>
        );
        
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ 
        p: 3, 
        mb: 4, 
        borderRadius: 2,
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      }}>
        <Typography variant="h4" fontWeight="medium" gutterBottom>
          AI Test Analysis
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload your medical test files and get AI-powered analysis and recommendations.
        </Typography>
      </Paper>
      
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      {renderStepContent(activeStep)}
      
      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Add Notes & Save Report
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Add any personal notes about this test result before saving it to your records.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Your Notes"
            fullWidth
            multiline
            rows={4}
            value={patientNotes}
            onChange={(e) => setPatientNotes(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpenDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button 
            onClick={handleSaveAnalysis} 
            variant="contained" 
            disabled={reportsLoading}
            sx={{ borderRadius: 2, px: 3 }}
          >
            {reportsLoading ? <CircularProgress size={24} /> : 'Save Report'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar
        open={openNotification}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notificationType} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {notificationMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AIAnalysis; 