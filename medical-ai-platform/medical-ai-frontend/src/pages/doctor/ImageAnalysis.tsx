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
} from '@mui/material';
import { styled } from '@mui/material/styles';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DashboardLayout from '../../components/DashboardLayout';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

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

const ImageAnalysis = () => {
  const theme = useTheme();
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageType, setImageType] = useState('xray');
  const [bodyPart, setBodyPart] = useState('chest');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch available AI models when component mounts
    const fetchModels = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/ai/models`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.data && response.data.models) {
          setAvailableModels(response.data.models);
          if (response.data.models.length > 0) {
            setSelectedModel(response.data.models[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching AI models:', err);
        setError('Failed to load available AI models. Please try again later.');
      }
    };

    fetchModels();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      setFile(selectedFile);
      
      // Create image preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      
      // Reset any previous upload or analysis
      setUploadedImageId(null);
      setAnalysisResults(null);
      setError(null);
      
      // Set a default title based on file name
      setTitle(selectedFile.name.split('.')[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (!title) {
      setError('Please provide a title for the image');
      return;
    }

    setError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('image_type', imageType);
    formData.append('body_part', bodyPart);
    formData.append('metadata', JSON.stringify({}));

    try {
      const response = await axios.post(`${API_BASE_URL}/images/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data && response.data.success) {
        setUploadedImageId(response.data.image_id);
      } else {
        setError('Upload failed: ' + (response.data?.error || 'Unknown error'));
      }
    } catch (err: any) {
      console.error('Error uploading image:', err);
      setError('Upload failed: ' + (err.response?.data?.detail || err.message || 'Unknown error'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImageId) {
      setError('Please upload an image first');
      return;
    }

    if (!selectedModel) {
      setError('Please select an AI model');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/ai/analyze/${uploadedImageId}`, 
        { model_name: selectedModel },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data && response.data.success) {
        setAnalysisResults(response.data);
        
        // Fetch the complete result if needed
        if (response.data.result_id) {
          fetchCompleteResults(response.data.result_id);
        }
      } else {
        setError('Analysis failed: ' + (response.data?.error || 'Unknown error'));
      }
    } catch (err: any) {
      console.error('Error analyzing image:', err);
      setError('Analysis failed: ' + (err.response?.data?.detail || err.message || 'Unknown error'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchCompleteResults = async (resultId: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/ai/results/${resultId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data) {
        setAnalysisResults(response.data);
      }
    } catch (err) {
      console.error('Error fetching complete results:', err);
    }
  };

  const renderAnalysisReport = () => {
    if (!analysisResults) return null;

    return (
      <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
        <Typography variant="h5" gutterBottom>
          <AssessmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Analysis Report
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6">Diagnosis</Typography>
                <Typography variant="body1" color={theme.palette.text.secondary}>
                  {analysisResults.prediction || analysisResults.diagnosis || 'No diagnosis available'}
                </Typography>
                
                {analysisResults.confidence && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2">Confidence: {(analysisResults.confidence * 100).toFixed(2)}%</Typography>
                    <LinearProgressWithLabel value={analysisResults.confidence * 100} />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6">Key Findings</Typography>
                {analysisResults.findings ? (
                  <ul>
                    {(Array.isArray(analysisResults.findings) ? 
                      analysisResults.findings : 
                      Object.entries(analysisResults.findings)).map((finding: any, index: number) => (
                      <li key={index}>
                        {Array.isArray(finding) ? 
                          <><strong>{finding[0]}:</strong> {finding[1]}</> : 
                          finding}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Typography variant="body2">No specific findings available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {analysisResults.visualizations && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Visualizations</Typography>
                  <Grid container spacing={2}>
                    {analysisResults.visualizations.map((viz: any, index: number) => (
                      <Grid item xs={12} md={6} key={index}>
                        <Paper elevation={1} sx={{ p: 2 }}>
                          <Typography variant="subtitle1" gutterBottom>{viz.title}</Typography>
                          {renderVisualization(viz)}
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6">Recommendations</Typography>
                {analysisResults.recommendations ? (
                  <ul>
                    {(Array.isArray(analysisResults.recommendations) ? 
                      analysisResults.recommendations : 
                      Object.entries(analysisResults.recommendations)).map((rec: any, index: number) => (
                      <li key={index}>
                        {Array.isArray(rec) ? 
                          <><strong>{rec[0]}:</strong> {rec[1]}</> : 
                          rec}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Typography variant="body2">No specific recommendations available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    );
  };

  const renderVisualization = (viz: any) => {
    if (!viz || !viz.type || !viz.data) {
      return <Typography color="error">Invalid visualization data</Typography>;
    }

    switch (viz.type.toLowerCase()) {
      case 'bar':
        return <Bar data={viz.data} options={viz.options} />;
      case 'pie':
        return <Pie data={viz.data} options={viz.options} />;
      case 'line':
        return <Line data={viz.data} options={viz.options} />;
      case 'image':
        return <img src={viz.data} alt={viz.title} style={{ maxWidth: '100%' }} />;
      default:
        return <Typography color="error">Unsupported visualization type: {viz.type}</Typography>;
    }
  };

  return (
    <DashboardLayout
      title="Image Analysis"
      menuItems={[]}
    >
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          <AnalyticsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Medical Image Analysis
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" paragraph>
          Upload and analyze medical images using AI models
        </Typography>

        <Grid container spacing={3}>
          {/* Upload Section */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                <ImageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Upload Medical Image
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Stack spacing={3}>
                <Button
                  component="label"
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  sx={{ height: 56 }}
                >
                  Select Image
                  <VisuallyHiddenInput type="file" accept="image/*" onChange={handleFileChange} />
                </Button>

                {imagePreview && (
                  <Box sx={{ textAlign: 'center' }}>
                    <img 
                      src={imagePreview} 
                      alt="Selected" 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px', 
                        marginBottom: '10px',
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: '4px'
                      }} 
                    />
                  </Box>
                )}

                <TextField
                  label="Title"
                  fullWidth
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <FormControl fullWidth>
                  <InputLabel>Image Type</InputLabel>
                  <Select
                    value={imageType}
                    label="Image Type"
                    onChange={(e) => setImageType(e.target.value)}
                  >
                    <MenuItem value="xray">X-Ray</MenuItem>
                    <MenuItem value="mri">MRI</MenuItem>
                    <MenuItem value="ct">CT Scan</MenuItem>
                    <MenuItem value="ultrasound">Ultrasound</MenuItem>
                    <MenuItem value="pathology">Pathology</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>Body Part</InputLabel>
                  <Select
                    value={bodyPart}
                    label="Body Part"
                    onChange={(e) => setBodyPart(e.target.value)}
                  >
                    <MenuItem value="head">Head</MenuItem>
                    <MenuItem value="chest">Chest</MenuItem>
                    <MenuItem value="abdomen">Abdomen</MenuItem>
                    <MenuItem value="pelvis">Pelvis</MenuItem>
                    <MenuItem value="spine">Spine</MenuItem>
                    <MenuItem value="upper_extremity">Upper Extremity</MenuItem>
                    <MenuItem value="lower_extremity">Lower Extremity</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleUpload}
                  disabled={!file || isUploading}
                  startIcon={isUploading ? <CircularProgress size={24} /> : null}
                >
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </Button>

                {uploadedImageId && (
                  <Typography variant="body2" color="success.main">
                    Image uploaded successfully! You can now analyze it.
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>

          {/* Analysis Section */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                <DescriptionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Analyze with AI
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Stack spacing={3}>
                <FormControl fullWidth>
                  <InputLabel>Select AI Model</InputLabel>
                  <Select
                    value={selectedModel}
                    label="Select AI Model"
                    onChange={(e) => setSelectedModel(e.target.value)}
                    disabled={!uploadedImageId || availableModels.length === 0}
                  >
                    {availableModels.length > 0 ? (
                      availableModels.map((model) => (
                        <MenuItem key={model} value={model}>
                          {model}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled value="">
                        No models available
                      </MenuItem>
                    )}
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleAnalyze}
                  disabled={!uploadedImageId || !selectedModel || isAnalyzing}
                  startIcon={isAnalyzing ? <CircularProgress size={24} color="inherit" /> : <AssessmentIcon />}
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Image'}
                </Button>

                {error && (
                  <Typography variant="body2" color="error">
                    {error}
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>

          {/* Results Section */}
          <Grid item xs={12}>
            {renderAnalysisReport()}
          </Grid>
        </Grid>
      </Container>
    </DashboardLayout>
  );
};

// Helper component for confidence visualization
const LinearProgressWithLabel = (props: { value: number }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      <Box sx={{ width: '100%', mr: 1 }}>
        <LinearProgress variant="determinate" value={props.value} color={
          props.value < 30 ? "error" : props.value < 70 ? "warning" : "success"
        } />
      </Box>
      <Box sx={{ minWidth: 35 }}>
        <Typography variant="body2" color="text.secondary">{`${Math.round(
          props.value,
        )}%`}</Typography>
      </Box>
    </Box>
  );
};

export default ImageAnalysis; 