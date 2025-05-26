import React, { useState, useRef } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  SelectChangeEvent,
} from '@mui/material';
import {
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
  BubbleChart as BubbleChartIcon,
  Add as AddIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { Line, Bar, Pie, Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ChartOptions,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

// Définir les types spécifiques pour chaque type de graphique
type LineChartData = {
  labels?: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
    tension?: number;
    borderDash?: number[];
  }[];
};

type BarChartData = {
  labels?: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
};

type PieChartData = {
  labels?: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
};

type ScatterChartData = {
  datasets: {
    label: string;
    data: { x: number; y: number }[];
    backgroundColor?: string;
  }[];
};

interface Visualization {
  id: number;
  title: string;
  type: 'line' | 'bar' | 'pie' | 'scatter';
  description: string;
  lastUpdated: string;
  data: LineChartData | BarChartData | PieChartData | ScatterChartData;
}

// Mock data for visualizations
const mockVisualizations: Visualization[] = [
  {
    id: 1,
    title: 'Diabetes Prediction Accuracy',
    type: 'line',
    description: 'Model accuracy over time for diabetes prediction',
    lastUpdated: '2024-02-15',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Model Accuracy',
          data: [0.82, 0.85, 0.87, 0.89, 0.91, 0.92],
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.4,
        },
        {
          label: 'Baseline',
          data: [0.75, 0.75, 0.75, 0.75, 0.75, 0.75],
          borderColor: 'rgba(255, 99, 132, 1)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderDash: [5, 5],
        },
      ],
    },
  },
  {
    id: 2,
    title: 'Heart Disease Risk Factors',
    type: 'bar',
    description: 'Importance of different risk factors in heart disease prediction',
    lastUpdated: '2024-01-20',
    data: {
      labels: ['Age', 'Blood Pressure', 'Cholesterol', 'BMI', 'Smoking', 'Family History'],
      datasets: [
        {
          label: 'Feature Importance',
          data: [0.25, 0.18, 0.15, 0.12, 0.17, 0.13],
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)',
            'rgba(255, 159, 64, 0.6)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    },
  },
  {
    id: 3,
    title: 'Patient Demographics',
    type: 'pie',
    description: 'Distribution of patients by age group',
    lastUpdated: '2024-02-10',
    data: {
      labels: ['18-30', '31-45', '46-60', '61-75', '76+'],
      datasets: [
        {
          label: 'Patients',
          data: [15, 25, 30, 20, 10],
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
  },
  {
    id: 4,
    title: 'Blood Test Correlations',
    type: 'scatter',
    description: 'Correlation between different blood test parameters',
    lastUpdated: '2024-02-18',
    data: {
      datasets: [
        {
          label: 'Glucose vs. HbA1c',
          data: [
            { x: 85, y: 5.2 },
            { x: 90, y: 5.3 },
            { x: 95, y: 5.4 },
            { x: 100, y: 5.5 },
            { x: 110, y: 5.7 },
            { x: 120, y: 5.9 },
            { x: 130, y: 6.2 },
            { x: 140, y: 6.5 },
            { x: 150, y: 6.8 },
            { x: 160, y: 7.1 },
            { x: 170, y: 7.5 },
            { x: 180, y: 8.0 },
            { x: 190, y: 8.5 },
            { x: 200, y: 9.0 },
          ],
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
        },
      ],
    },
  },
];

const Visualizations: React.FC = () => {
  const [visualizations, setVisualizations] = useState<Visualization[]>(mockVisualizations);
  const [selectedVisualization, setSelectedVisualization] = useState<Visualization | null>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [createDialog, setCreateDialog] = useState<boolean>(false);
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie' | 'scatter'>('line');

  // Créer des références spécifiques pour chaque type de graphique
  const lineChartRef = useRef<ChartJS<'line', number[]>>(null);
  const barChartRef = useRef<ChartJS<'bar', number[]>>(null);
  const pieChartRef = useRef<ChartJS<'pie', number[]>>(null);
  const scatterChartRef = useRef<ChartJS<'scatter', { x: number; y: number }[]>>(null);

  const handleOpenDialog = (visualization: Visualization) => {
    setSelectedVisualization(visualization);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleOpenCreateDialog = () => {
    setCreateDialog(true);
  };

  const handleCloseCreateDialog = () => {
    setCreateDialog(false);
  };

  const handleChartTypeChange = (event: SelectChangeEvent) => {
    setChartType(event.target.value as 'line' | 'bar' | 'pie' | 'scatter');
  };

  const handleDownload = (visualization: Visualization) => {
    let chartRef;
    switch (visualization.type) {
      case 'line':
        chartRef = lineChartRef;
        break;
      case 'bar':
        chartRef = barChartRef;
        break;
      case 'pie':
        chartRef = pieChartRef;
        break;
      case 'scatter':
        chartRef = scatterChartRef;
        break;
    }

    if (chartRef?.current) {
      const canvas = chartRef.current.canvas;
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${visualization.title.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = image;
      link.click();
    }
  };

  const renderChart = (visualization: Visualization) => {
    const options: ChartOptions<'line' | 'bar' | 'pie' | 'scatter'> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        title: {
          display: false,
        },
      },
    };

    switch (visualization.type) {
      case 'line':
        return <Line 
          ref={lineChartRef} 
          data={visualization.data as LineChartData} 
          options={options as ChartOptions<'line'>} 
        />;
      case 'bar':
        return <Bar 
          ref={barChartRef} 
          data={visualization.data as BarChartData} 
          options={options as ChartOptions<'bar'>} 
        />;
      case 'pie':
        return <Pie 
          ref={pieChartRef} 
          data={visualization.data as PieChartData} 
          options={options as ChartOptions<'pie'>} 
        />;
      case 'scatter':
        return <Scatter 
          ref={scatterChartRef} 
          data={visualization.data as ScatterChartData} 
          options={options as ChartOptions<'scatter'>} 
        />;
      default:
        return <Typography>Unsupported chart type</Typography>;
    }
  };

  const getChartIcon = (type: 'line' | 'bar' | 'pie' | 'scatter') => {
    switch (type) {
      case 'line':
        return <TimelineIcon />;
      case 'bar':
        return <BarChartIcon />;
      case 'pie':
        return <PieChartIcon />;
      case 'scatter':
        return <BubbleChartIcon />;
      default:
        return <BarChartIcon />;
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Research Visualizations
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create and analyze visualizations from your research datasets
            </Typography>
          </Box>
          
        </Box>

        <Grid container spacing={3}>
          {visualizations.map((visualization) => (
            <Grid item xs={12} md={6} key={visualization.id}>
              <Card>
                <CardHeader
                  title={visualization.title}
                  subheader={`Last updated: ${visualization.lastUpdated}`}
                  action={
                    <Box>
                      <Tooltip title="View Details">
                        <IconButton onClick={() => handleOpenDialog(visualization)}>
                          <InfoIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download">
                        <IconButton onClick={() => handleDownload(visualization)}>
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Share">
                        <IconButton>
                          <ShareIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  }
                  avatar={
                    <Avatar sx={{ bgcolor: 'primary.light' }}>
                      {getChartIcon(visualization.type)}
                    </Avatar>
                  }
                />
                <Divider />
                <CardContent>
                  <Box sx={{ height: 300 }}>
                    {renderChart(visualization)}
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    {visualization.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Visualization Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {selectedVisualization && (
          <>
            <DialogTitle>{selectedVisualization.title}</DialogTitle>
            <DialogContent>
              <Typography variant="subtitle1" gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" paragraph>
                {selectedVisualization.description}
              </Typography>
              
              <Box sx={{ height: 400, my: 3 }}>
                {renderChart(selectedVisualization)}
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2">Chart Type</Typography>
                  <Typography variant="body2">{selectedVisualization.type}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2">Last Updated</Typography>
                  <Typography variant="body2">{selectedVisualization.lastUpdated}</Typography>
                </Grid>
              </Grid>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle1" gutterBottom>
                Data Source
              </Typography>
              <Typography variant="body2">
                This visualization is based on the dataset "Medical Research Data Collection".
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button 
                startIcon={<DownloadIcon />}
                onClick={() => handleDownload(selectedVisualization)}
              >
                Download
              </Button>
              <Button startIcon={<ShareIcon />}>
                Share
              </Button>
              <Button onClick={handleCloseDialog}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Create Visualization Dialog */}
      <Dialog
        open={createDialog}
        onClose={handleCloseCreateDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Create New Visualization</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" paragraph sx={{ mt: 1 }}>
            Create a new visualization from your research datasets.
          </Typography>
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Visualization Title"
                fullWidth
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description"
                fullWidth
                variant="outlined"
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Chart Type</InputLabel>
                <Select
                  value={chartType}
                  label="Chart Type"
                  onChange={handleChartTypeChange}
                >
                  <MenuItem value="line">Line Chart</MenuItem>
                  <MenuItem value="bar">Bar Chart</MenuItem>
                  <MenuItem value="pie">Pie Chart</MenuItem>
                  <MenuItem value="scatter">Scatter Plot</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Data Source</InputLabel>
                <Select
                  label="Data Source"
                  defaultValue=""
                >
                  <MenuItem value="diabetes">Diabetes Patient Records</MenuItem>
                  <MenuItem value="heart">Heart Disease Prediction Data</MenuItem>
                  <MenuItem value="imaging">Medical Imaging Collection</MenuItem>
                  <MenuItem value="blood">Blood Test Results</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  mt: 2,
                  textAlign: 'center',
                  bgcolor: 'background.default',
                }}
              >
                <Typography variant="subtitle1" gutterBottom>
                  Data Configuration
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Configure your visualization data based on the selected dataset.
                  Additional configuration options will appear based on the chart type.
                </Typography>
                
                {chartType === 'line' && (
                  <Box sx={{ mt: 2 }}>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>X-Axis Field</InputLabel>
                      <Select
                        label="X-Axis Field"
                        defaultValue=""
                      >
                        <MenuItem value="date">Date</MenuItem>
                        <MenuItem value="age">Age</MenuItem>
                        <MenuItem value="glucose">Glucose Level</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Y-Axis Field</InputLabel>
                      <Select
                        label="Y-Axis Field"
                        defaultValue=""
                      >
                        <MenuItem value="a1c">HbA1c</MenuItem>
                        <MenuItem value="bmi">BMI</MenuItem>
                        <MenuItem value="bp">Blood Pressure</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}
                
                {chartType === 'bar' && (
                  <Box sx={{ mt: 2 }}>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>Category Field</InputLabel>
                      <Select
                        label="Category Field"
                        defaultValue=""
                      >
                        <MenuItem value="age_group">Age Group</MenuItem>
                        <MenuItem value="gender">Gender</MenuItem>
                        <MenuItem value="risk_factor">Risk Factor</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Value Field</InputLabel>
                      <Select
                        label="Value Field"
                        defaultValue=""
                      >
                        <MenuItem value="count">Count</MenuItem>
                        <MenuItem value="average">Average</MenuItem>
                        <MenuItem value="sum">Sum</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}
                
                {chartType === 'pie' && (
                  <Box sx={{ mt: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>Category Field</InputLabel>
                      <Select
                        label="Category Field"
                        defaultValue=""
                      >
                        <MenuItem value="age_group">Age Group</MenuItem>
                        <MenuItem value="gender">Gender</MenuItem>
                        <MenuItem value="diagnosis">Diagnosis</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}
                
                {chartType === 'scatter' && (
                  <Box sx={{ mt: 2 }}>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>X-Axis Field</InputLabel>
                      <Select
                        label="X-Axis Field"
                        defaultValue=""
                      >
                        <MenuItem value="glucose">Glucose Level</MenuItem>
                        <MenuItem value="bmi">BMI</MenuItem>
                        <MenuItem value="age">Age</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Y-Axis Field</InputLabel>
                      <Select
                        label="Y-Axis Field"
                        defaultValue=""
                      >
                        <MenuItem value="a1c">HbA1c</MenuItem>
                        <MenuItem value="bp">Blood Pressure</MenuItem>
                        <MenuItem value="cholesterol">Cholesterol</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCreateDialog}>Cancel</Button>
          <Button variant="contained">Create Visualization</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Visualizations;