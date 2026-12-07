import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
  Alert,
  Tab,
  Tabs,
} from '@mui/material';
import { aiService } from '../../services/api';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PersonIcon from '@mui/icons-material/Person';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BubbleChartIcon from '@mui/icons-material/BubbleChart';
import CompareIcon from '@mui/icons-material/Compare';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';

interface PatientData {
  age: number;
  gender: string;
  bmi: number;
  hypertension: number;
  heart_disease: number;
  smoking_history: string;
  hba1c_level: number;
  blood_glucose_level: number;
}

interface DoctorInfo {
  name: string;
  specialty: string;
  license_number: string;
  hospital: string;
  notes: string;
}

const initialPatientData: PatientData = {
  age: 45,
  gender: 'Male',
  bmi: 25.0,
  hypertension: 0,
  heart_disease: 0,
  smoking_history: 'never',
  hba1c_level: 5.7,
  blood_glucose_level: 100,
};

const initialDoctorInfo: DoctorInfo = {
  name: '',
  specialty: 'Endocrinologue',
  license_number: '',
  hospital: '',
  notes: '',
};

// Fonction pour afficher les visualisations Plotly améliorée
const PlotlyVisualization = ({ htmlContent, title }: { htmlContent: string, title?: string }) => {
  return (
    <Box 
      sx={{ 
        width: '100%',
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        backgroundColor: 'white',
        p: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: '0 6px 25px rgba(0,0,0,0.15)',
          transform: 'translateY(-5px)'
        }
      }}
    >
      {title && (
        <Typography variant="h6" align="center" color="primary" sx={{ mb: 2 }}>
          {title}
        </Typography>
      )}
      <Box 
        dangerouslySetInnerHTML={{ __html: htmlContent }} 
        sx={{ 
          width: '100%', 
          height: '380px',
          '& .plotly': { width: '100%', height: '100%' },
          '& .main-svg': { borderRadius: '8px' }
        }} 
      />
    </Box>
  );
};

const DiabetesPrediction: React.FC = () => {
  const [patientData, setPatientData] = useState<PatientData>(initialPatientData);
  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo>(initialDoctorInfo);
  const [loading, setLoading] = useState<boolean>(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [reportUrl, setReportUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [currentVisualization, setCurrentVisualization] = useState<number>(0);

  const handlePatientDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPatientData((prev) => ({
      ...prev,
      [name]: name === 'hypertension' || name === 'heart_disease' 
        ? parseInt(value) 
        : name === 'age' || name === 'bmi' || name === 'hba1c_level' || name === 'blood_glucose_level' 
          ? parseFloat(value) 
          : value,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setPatientData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDoctorInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDoctorInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePrediction = async () => {
    try {
      setLoading(true);
      setError('');
      setPredictionResult(null);
      setReportUrl('');
      
      const result = await aiService.predictDiabetes(patientData);
      setPredictionResult(result);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Une erreur est survenue lors de la prédiction');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await aiService.generateDiabetesPDFReport(patientData, doctorInfo);
      setPredictionResult(result);
      if (result.pdf_url) {
        setReportUrl(result.pdf_url);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Une erreur est survenue lors de la génération du rapport');
    } finally {
      setLoading(false);
    }
  };

  // Handler pour changer de visualisation
  const handleVisualizationChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentVisualization(newValue);
  };

  // Ajoutez ces fonctions pour mieux gérer les visualisations
  const getVisualizationTitles = () => {
    return [
      "Probabilité de Diabète",
      "Facteurs de Risque",
      "Comparaison des Facteurs"
    ];
  };

  const renderVisualizations = () => {
    if (!predictionResult || !predictionResult.plotly_charts) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Aucune visualisation disponible
          </Typography>
        </Box>
      );
    }

    const titles = getVisualizationTitles();
    const charts = [
      predictionResult.plotly_charts.prediction_chart,
      predictionResult.plotly_charts.risk_factors_chart,
      predictionResult.plotly_charts.factors_comparison_chart
    ];

    // Affichage en mode onglets
    return (
      <Box sx={{ width: '100%' }}>
        <Box sx={{ 
          borderBottom: 1, 
          borderColor: 'divider', 
          mb: 2,
          bgcolor: 'background.paper',
          borderRadius: '8px 8px 0 0',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <Tabs 
            value={currentVisualization} 
            onChange={handleVisualizationChange}
            variant="fullWidth"
            scrollButtons="auto"
            textColor="primary"
            indicatorColor="primary"
            sx={{ 
              '& .MuiTab-root': { 
                fontWeight: 'bold',
                py: 2
              }
            }}
          >
            <Tab icon={<DonutLargeIcon />} label="Prédiction" />
            <Tab icon={<BubbleChartIcon />} label="Facteurs" />
            <Tab icon={<CompareIcon />} label="Comparaison" />
          </Tabs>
        </Box>
        
        {charts.map((chart, index) => (
          currentVisualization === index && chart && (
            <PlotlyVisualization 
              key={index}
              htmlContent={chart} 
              title={titles[index]}
            />
          )
        ))}
      </Box>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper 
            sx={{ 
              p: 2, 
              display: 'flex', 
              flexDirection: 'column',
              background: 'linear-gradient(90deg, rgba(63,81,181,0.1) 0%, rgba(0,0,0,0) 100%)'
            }}
          >
            <Typography variant="h4" gutterBottom component="div" sx={{ fontWeight: 600 }}>
              <LocalHospitalIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Prédiction de Diabète
            </Typography>
            <Typography variant="body1" paragraph>
              Cet outil permet de prédire le risque de diabète d'un patient en fonction de ses paramètres médicaux. 
              Vous pouvez également générer un rapport PDF détaillé.
            </Typography>
          </Paper>
        </Grid>
        
        {/* Section Données Patient */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h5" component="div" gutterBottom sx={{ fontWeight: 500 }}>
                <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Données du Patient
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Âge"
                    name="age"
                    type="number"
                    fullWidth
                    value={patientData.age}
                    onChange={handlePatientDataChange}
                    InputProps={{ inputProps: { min: 0, max: 120 } }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Genre</InputLabel>
                    <Select
                      name="gender"
                      value={patientData.gender}
                      label="Genre"
                      onChange={handleSelectChange}
                    >
                      <MenuItem value="Male">Homme</MenuItem>
                      <MenuItem value="Female">Femme</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="IMC"
                    name="bmi"
                    type="number"
                    fullWidth
                    value={patientData.bmi}
                    onChange={handlePatientDataChange}
                    helperText="Indice de masse corporelle"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Hypertension</InputLabel>
                    <Select
                      name="hypertension"
                      value={patientData.hypertension.toString()}
                      label="Hypertension"
                      onChange={handleSelectChange}
                    >
                      <MenuItem value="0">Non</MenuItem>
                      <MenuItem value="1">Oui</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Maladie cardiaque</InputLabel>
                    <Select
                      name="heart_disease"
                      value={patientData.heart_disease.toString()}
                      label="Maladie cardiaque"
                      onChange={handleSelectChange}
                    >
                      <MenuItem value="0">Non</MenuItem>
                      <MenuItem value="1">Oui</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Tabagisme</InputLabel>
                    <Select
                      name="smoking_history"
                      value={patientData.smoking_history}
                      label="Tabagisme"
                      onChange={handleSelectChange}
                    >
                      <MenuItem value="never">Jamais</MenuItem>
                      <MenuItem value="former">Ancien fumeur</MenuItem>
                      <MenuItem value="current">Fumeur actuel</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="HbA1c"
                    name="hba1c_level"
                    type="number"
                    fullWidth
                    value={patientData.hba1c_level}
                    onChange={handlePatientDataChange}
                    helperText="Taux d'hémoglobine glyquée (%)"
                    InputProps={{ inputProps: { step: 0.1 } }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Glucose"
                    name="blood_glucose_level"
                    type="number"
                    fullWidth
                    value={patientData.blood_glucose_level}
                    onChange={handlePatientDataChange}
                    helperText="Taux de glucose sanguin (mg/dL)"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Section Information Médecin */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h5" component="div" gutterBottom sx={{ fontWeight: 500 }}>
                <AssessmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Information du Médecin
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Nom et prénom"
                    name="name"
                    fullWidth
                    value={doctorInfo.name}
                    onChange={handleDoctorInfoChange}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Spécialité"
                    name="specialty"
                    fullWidth
                    value={doctorInfo.specialty}
                    onChange={handleDoctorInfoChange}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Numéro de licence"
                    name="license_number"
                    fullWidth
                    value={doctorInfo.license_number}
                    onChange={handleDoctorInfoChange}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Hôpital / Clinique"
                    name="hospital"
                    fullWidth
                    value={doctorInfo.hospital}
                    onChange={handleDoctorInfoChange}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Notes et recommandations"
                    name="notes"
                    fullWidth
                    multiline
                    rows={3}
                    value={doctorInfo.notes}
                    onChange={handleDoctorInfoChange}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Button 
              variant="contained" 
              color="primary" 
              size="large"
              onClick={handlePrediction}
              disabled={loading}
              sx={{ minWidth: '45%' }}
            >
              {loading ? <CircularProgress size={24} /> : 'Prédire le risque'}
            </Button>
            
            <Button 
              variant="contained" 
              color="secondary" 
              size="large"
              onClick={handleGenerateReport}
              disabled={loading}
              sx={{ minWidth: '45%' }}
            >
              {loading ? <CircularProgress size={24} /> : 'Générer un rapport PDF'}
            </Button>
          </Box>
        </Grid>
        
        {/* Section Résultat */}
        {error && (
          <Grid item xs={12}>
            <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
          </Grid>
        )}
        
        {predictionResult && (
          <Grid item xs={12}>
            <Card 
              elevation={3} 
              sx={{ 
                mt: 2,
                borderRadius: 2,
                overflow: 'hidden',
                backgroundImage: 'linear-gradient(to bottom right, rgba(240,240,255,0.1), rgba(255,255,255,0.8))'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom fontWeight="bold" color="primary">
                  Résultat de la prédiction
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    {renderVisualizations()}
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Paper 
                      elevation={2} 
                      sx={{ 
                        p: 3, 
                        borderRadius: 2,
                        bgcolor: predictionResult.prediction === 1 ? 'rgba(255, 235, 238, 0.9)' : 'rgba(232, 245, 233, 0.9)',
                        border: `1px solid ${predictionResult.prediction === 1 ? '#ffcdd2' : '#c8e6c9'}`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          boxShadow: '0 6px 20px rgba(0,0,0,0.1)'
                        }
                      }}
                    >
                      <Typography variant="h6" gutterBottom fontWeight="bold" color={predictionResult.prediction === 1 ? 'error' : 'success'}>
                        Probabilité de diabète : {
                          predictionResult.probability && predictionResult.probability.diabetic ? 
                          (parseFloat(predictionResult.probability.diabetic) * 100).toFixed(1) : 
                          (parseFloat(predictionResult.probability) * 100).toFixed(1)
                        }%
                      </Typography>
                      
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        p: 2, 
                        mb: 2,
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)'
                      }}>
                        <Box sx={{ mr: 2 }}>
                          {predictionResult.prediction === 1 ? 
                            <LocalHospitalIcon color="error" fontSize="large" /> : 
                            <AssessmentIcon color="success" fontSize="large" />
                          }
                        </Box>
                        <Typography variant="body1" fontWeight="medium">
                          <strong>Diagnostic :</strong> {predictionResult.prediction === 1 ? 'Risque élevé de diabète' : 'Risque faible de diabète'}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" paragraph sx={{ mt: 2, fontStyle: 'italic' }}>
                        Cette prédiction est basée sur les facteurs de risque fournis. Veuillez noter que cet outil ne remplace pas
                        un diagnostic médical complet. Pour confirmer ce résultat, des tests supplémentaires sont recommandés.
                      </Typography>
                      
                      {reportUrl && (
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<FileDownloadIcon />}
                          onClick={() => window.open(reportUrl, '_blank')}
                          sx={{ 
                            mt: 2,
                            borderRadius: 2,
                            py: 1.2,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                            '&:hover': {
                              boxShadow: '0 6px 15px rgba(0,0,0,0.3)',
                            }
                          }}
                          fullWidth
                        >
                          Télécharger le rapport PDF
                        </Button>
                      )}
                    </Paper>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default DiabetesPrediction; 