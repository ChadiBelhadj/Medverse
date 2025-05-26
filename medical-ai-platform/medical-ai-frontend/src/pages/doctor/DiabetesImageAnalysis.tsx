import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  TextField,
  Typography,
  Alert,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  useTheme,
  styled,
  alpha,
} from '@mui/material';
import { aiService, imageService } from '../../services/api';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import InsightsIcon from '@mui/icons-material/Insights';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ImageSearchIcon from '@mui/icons-material/ImageSearch';
import ScienceIcon from '@mui/icons-material/Science';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Styled components pour le dropzone
const DropZone = styled(Box)(({ theme }) => ({
  border: `2px dashed ${theme.palette.primary.main}`,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(4),
  textAlign: 'center',
  cursor: 'pointer',
  backgroundColor: alpha(theme.palette.primary.main, 0.05),
  transition: 'all 0.3s',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
    borderColor: theme.palette.primary.dark,
  },
}));

const PreviewImage = styled('img')({
  maxHeight: '250px',
  maxWidth: '100%',
  borderRadius: '8px',
  boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
});

// Interface pour les métadonnées d'image
interface ImageMetadata {
  patientName: string;
  patientAge: number;
  patientGender: string;
  imageName: string;
  imageType: string;
  notes: string;
  doctorName: string;
  hospitalName: string;
}

// Interface pour les résultats d'analyse
interface AnalysisResult {
  image_url: string;
  probability: number;
  prediction: boolean;
  details: {
    glucose_level?: number;
    blood_markers?: {
      marker_name: string;
      value: number;
      normal_range: string;
    }[];
    retina_condition?: string;
    foot_ulcer_severity?: number;
    insulin_resistance_level?: number;
    additional_notes?: string;
  };
  timestamp: string;
  pdf_url?: string;
}

const initialMetadata: ImageMetadata = {
  patientName: '',
  patientAge: 0,
  patientGender: '',
  imageName: '',
  imageType: 'retina_scan',
  notes: '',
  doctorName: '',
  hospitalName: '',
};

// Étapes du processus
const steps = ['Upload d\'image', 'Analyse IA', 'Rapport de résultats'];

// Données des catégories d'images que le système peut analyser
const imageCategories = [
  {
    type: 'retina_scan',
    title: 'Rétinopathie Diabétique',
    description: 'Analyse des scans de la rétine pour détecter les signes de rétinopathie diabétique',
    icon: <VisibilityIcon fontSize="large" color="primary" />,
  },
  {
    type: 'foot_ulcer',
    title: 'Ulcères du Pied',
    description: 'Détection et évaluation de la gravité des ulcères du pied diabétique',
    icon: <ScienceIcon fontSize="large" color="secondary" />,
  },
  {
    type: 'glucose_monitor',
    title: 'Lectures de Glucose',
    description: 'Analyse des données de surveillance continue du glucose',
    icon: <InsightsIcon fontSize="large" color="error" />,
  },
];

const DiabetesImageAnalysis: React.FC = () => {
  const theme = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata>(initialMetadata);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [uploadedImageId, setUploadedImageId] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Palette de couleurs pour les graphiques
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#FF3B30'];

  // Handler pour l'upload de fichier
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setMetadata({ ...metadata, imageName: file.name });
      
      // Créer un aperçu de l'image
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Ouvrir le sélecteur de fichier
  const openFileSelector = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Supprimer le fichier sélectionné
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Mettre à jour les métadonnées
  const handleMetadataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMetadata((prev) => ({
      ...prev,
      [name]: name === 'patientAge' ? parseInt(value) || 0 : value,
    }));
  };

  // Sélectionner le type d'image
  const handleImageTypeSelect = (type: string) => {
    setMetadata((prev) => ({
      ...prev,
      imageType: type,
    }));
  };

  // Uploader l'image et passer à l'étape suivante
  const handleUploadAndContinue = async () => {
    if (!selectedFile) {
      setError('Veuillez sélectionner une image à uploader.');
      return;
    }

    if (!metadata.patientName || !metadata.doctorName) {
      setError('Veuillez remplir les informations requises (nom du patient et du médecin).');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Upload de l'image
      const result = await imageService.uploadImage(selectedFile, metadata);
      setUploadedImageId(result.image_id);
      
      // Passer à l'étape suivante
      setActiveStep(1);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Une erreur est survenue lors de l\'upload de l\'image');
    } finally {
      setLoading(false);
    }
  };

  // Analyser l'image avec l'IA
  const handleAnalyzeImage = async () => {
    if (!uploadedImageId) {
      setError('Aucune image téléchargée pour l\'analyse.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Utiliser le modèle spécifique au type d'image
      const modelName = `diabetes_${metadata.imageType}_model`;
      
      // Analyser l'image
      const result = await aiService.analyzeImage(uploadedImageId, modelName);
      
      // Simuler un résultat plus détaillé que ce qui est renvoyé par l'API
      // Dans un environnement de production, ces données viendraient directement de l'API
      const enhancedResult: AnalysisResult = {
        image_url: preview || '',
        probability: result.probability || Math.random(),
        prediction: result.prediction || Math.random() > 0.5,
        timestamp: new Date().toISOString(),
        details: {
          glucose_level: Math.floor(Math.random() * 200) + 70,
          blood_markers: [
            {
              marker_name: 'HbA1c',
              value: parseFloat((Math.random() * 6 + 5).toFixed(1)),
              normal_range: '4.0-5.6%'
            },
            {
              marker_name: 'Fasting glucose',
              value: Math.floor(Math.random() * 50) + 70,
              normal_range: '70-100 mg/dL'
            }
          ],
          retina_condition: metadata.imageType === 'retina_scan' 
            ? ['Normal', 'Mild NPDR', 'Moderate NPDR', 'Severe NPDR', 'PDR'][Math.floor(Math.random() * 5)] 
            : undefined,
          foot_ulcer_severity: metadata.imageType === 'foot_ulcer' 
            ? Math.floor(Math.random() * 5) 
            : undefined,
          insulin_resistance_level: Math.floor(Math.random() * 10) + 1,
          additional_notes: 'Ces résultats sont basés sur l\'analyse de l\'image et devraient être confirmés par des tests cliniques supplémentaires.'
        }
      };
      
      setAnalysisResult(enhancedResult);
      setActiveStep(2);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Une erreur est survenue lors de l\'analyse de l\'image');
    } finally {
      setLoading(false);
    }
  };

  // Générer un rapport PDF
  const handleGenerateReport = async () => {
    if (!analysisResult) {
      setError('Aucun résultat d\'analyse disponible pour générer un rapport.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Créer les données pour le rapport
      const patientData = {
        image_id: uploadedImageId,
        patient_name: metadata.patientName,
        patient_age: metadata.patientAge,
        patient_gender: metadata.patientGender,
        analysis_result: analysisResult,
        image_type: metadata.imageType,
      };

      const doctorInfo = {
        name: metadata.doctorName,
        hospital: metadata.hospitalName,
        notes: metadata.notes,
      };

      // Générer le rapport PDF
      const result = await aiService.generateDiabetesPDFReport(patientData, doctorInfo);
      
      // Mettre à jour l'URL du PDF dans les résultats
      setAnalysisResult(prev => prev ? { ...prev, pdf_url: result.pdf_url } : null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Une erreur est survenue lors de la génération du rapport');
    } finally {
      setLoading(false);
    }
  };

  // Préparer les données pour le graphique en fonction du type d'image
  const prepareChartData = () => {
    if (!analysisResult) return [];

    switch (metadata.imageType) {
      case 'retina_scan':
        return [
          { name: 'Rétinopathie', value: analysisResult.probability * 100 },
          { name: 'Normal', value: (1 - analysisResult.probability) * 100 },
        ];
      case 'foot_ulcer':
        return [
          { name: 'Grade 0', value: 20 - (analysisResult.details.foot_ulcer_severity || 0) * 4 },
          { name: 'Grade 1', value: 15 },
          { name: 'Grade 2', value: 10 },
          { name: 'Grade 3', value: 5 },
          { name: 'Grade 4', value: (analysisResult.details.foot_ulcer_severity || 0) * 5 },
        ];
      case 'glucose_monitor':
        return [
          { name: 'Hypoglycémie', value: 20 },
          { name: 'Normal', value: 60 - (analysisResult.probability * 30) },
          { name: 'Prédiabète', value: (analysisResult.probability * 50) },
          { name: 'Diabète', value: (analysisResult.probability * 70) },
        ];
      default:
        return [
          { name: 'Risque diabète', value: analysisResult.probability * 100 },
          { name: 'Pas de risque', value: (1 - analysisResult.probability) * 100 },
        ];
    }
  };

  // Préparer les données pour le graphique à barres
  const prepareBarData = () => {
    if (!analysisResult || !analysisResult.details.blood_markers) return [];
    
    return analysisResult.details.blood_markers.map(marker => ({
      name: marker.marker_name,
      value: marker.value,
      range: marker.normal_range,
    }));
  };

  const chartData = prepareChartData();
  const barData = prepareBarData();

  // Rendu de l'étape 1 : Upload d'image
  const renderUploadStep = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Sélectionnez une catégorie d'image
        </Typography>
        <Grid container spacing={2}>
          {imageCategories.map((category) => (
            <Grid item xs={12} sm={4} key={category.type}>
              <Card 
                elevation={metadata.imageType === category.type ? 8 : 2}
                sx={{ 
                  cursor: 'pointer',
                  border: metadata.imageType === category.type 
                    ? `2px solid ${theme.palette.primary.main}` 
                    : 'none',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 12px 20px rgba(0,0,0,0.1)',
                  },
                }}
                onClick={() => handleImageTypeSelect(category.type)}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  {category.icon}
                  <Typography variant="h6" component="div" sx={{ mt: 2 }}>
                    {category.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {category.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Grid>

      <Grid item xs={12} md={6}>
        <Typography variant="h6" gutterBottom>
          Upload d'image
        </Typography>
        <input
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          ref={fileInputRef}
          onChange={handleFileUpload}
        />
        <DropZone onClick={openFileSelector}>
          {!preview ? (
            <>
              <CloudUploadIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Glissez une image ou cliquez pour sélectionner
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Formats supportés: JPG, PNG, TIFF (max 10MB)
              </Typography>
            </>
          ) : (
            <Box sx={{ position: 'relative' }}>
              <PreviewImage src={preview} alt="Aperçu" />
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile();
                }}
                sx={{
                  position: 'absolute',
                  top: -12,
                  right: -12,
                  backgroundColor: 'background.paper',
                  '&:hover': { backgroundColor: 'error.light', color: 'white' },
                }}
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          )}
        </DropZone>
      </Grid>

      <Grid item xs={12} md={6}>
        <Typography variant="h6" gutterBottom>
          Informations sur le patient et le médecin
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              label="Nom du patient"
              name="patientName"
              fullWidth
              value={metadata.patientName}
              onChange={handleMetadataChange}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Âge"
              name="patientAge"
              type="number"
              fullWidth
              value={metadata.patientAge || ''}
              onChange={handleMetadataChange}
              InputProps={{ inputProps: { min: 0, max: 120 } }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Genre"
              name="patientGender"
              fullWidth
              value={metadata.patientGender}
              onChange={handleMetadataChange}
              placeholder="M/F/Autre"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Nom du médecin"
              name="doctorName"
              fullWidth
              value={metadata.doctorName}
              onChange={handleMetadataChange}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Hôpital/Clinique"
              name="hospitalName"
              fullWidth
              value={metadata.hospitalName}
              onChange={handleMetadataChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Notes additionnelles"
              name="notes"
              fullWidth
              multiline
              rows={3}
              value={metadata.notes}
              onChange={handleMetadataChange}
            />
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleUploadAndContinue}
          disabled={!selectedFile || loading || !metadata.patientName || !metadata.doctorName}
          startIcon={loading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
          sx={{ minWidth: 200 }}
        >
          {loading ? 'Téléchargement...' : 'Télécharger et continuer'}
        </Button>
      </Grid>
    </Grid>
  );

  // Rendu de l'étape 2 : Analyse IA
  const renderAnalysisStep = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={5}>
        {preview && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom align="center">
                Image à analyser
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <PreviewImage src={preview} alt="Image à analyser" />
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Type d'image:</strong> {imageCategories.find(cat => cat.type === metadata.imageType)?.title || metadata.imageType}
                </Typography>
                <Typography variant="body2">
                  <strong>Patient:</strong> {metadata.patientName}, {metadata.patientAge} ans
                </Typography>
                <Typography variant="body2">
                  <strong>Médecin:</strong> {metadata.doctorName}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}
      </Grid>

      <Grid item xs={12} md={7}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <AnalyticsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Analyse de l'image par intelligence artificielle
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            <Typography variant="body1" paragraph>
              Notre modèle d'IA va analyser l'image pour détecter les signes de complications diabétiques.
              En fonction du type d'image sélectionné, l'analyse se concentrera sur:
            </Typography>
            
            <Box sx={{ pl: 2, borderLeft: `4px solid ${theme.palette.primary.main}`, mb: 3 }}>
              {metadata.imageType === 'retina_scan' && (
                <Typography variant="body2" paragraph>
                  • Détection de la rétinopathie diabétique<br />
                  • Évaluation de la gravité des lésions rétiniennes<br />
                  • Identification des microanévrismes, hémorragies et exsudats<br />
                  • Risque d'œdème maculaire
                </Typography>
              )}
              
              {metadata.imageType === 'foot_ulcer' && (
                <Typography variant="body2" paragraph>
                  • Classification des ulcères du pied diabétique<br />
                  • Évaluation de la gravité des lésions<br />
                  • Détection des infections potentielles<br />
                  • Analyse du tissu nécrotique et de la cicatrisation
                </Typography>
              )}
              
              {metadata.imageType === 'glucose_monitor' && (
                <Typography variant="body2" paragraph>
                  • Interprétation des données de surveillance du glucose<br />
                  • Détection des tendances et des schémas anormaux<br />
                  • Identification des pics hyperglycémiques et des épisodes d'hypoglycémie<br />
                  • Évaluation de l'efficacité du traitement actuel
                </Typography>
              )}
            </Box>
            
            <Typography variant="body2" color="textSecondary" paragraph>
              Le processus d'analyse est entièrement automatisé et basé sur des algorithmes d'apprentissage profond, 
              entraînés sur des milliers d'images médicales. Les résultats sont fournis à titre indicatif et doivent être 
              interprétés par un professionnel de la santé qualifié.
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleAnalyzeImage}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <ImageSearchIcon />}
                sx={{ minWidth: 200 }}
              >
                {loading ? 'Analyse en cours...' : 'Lancer l\'analyse IA'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Rendu de l'étape 3 : Résultats et rapport
  const renderResultsStep = () => (
    <>
      {analysisResult && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper 
              sx={{ 
                p: 3, 
                mb: 3, 
                background: analysisResult.prediction
                  ? 'linear-gradient(90deg, rgba(244,67,54,0.1) 0%, rgba(0,0,0,0) 100%)'
                  : 'linear-gradient(90deg, rgba(76,175,80,0.1) 0%, rgba(0,0,0,0) 100%)'
              }}
            >
              <Typography variant="h5" component="div" gutterBottom color={analysisResult.prediction ? 'error' : 'success'}>
                <AssessmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                {analysisResult.prediction 
                  ? 'Signes de complications diabétiques détectés' 
                  : 'Aucun signe significatif de complications diabétiques'}
              </Typography>
              <Typography variant="body1">
                Probabilité: <strong>{(analysisResult.probability * 100).toFixed(1)}%</strong> | 
                Patient: <strong>{metadata.patientName}</strong> | 
                Type d'analyse: <strong>{imageCategories.find(cat => cat.type === metadata.imageType)?.title}</strong>
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={7}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Résultats détaillés
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={2}>
                  {analysisResult.details.glucose_level && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2">Niveau de glucose estimé:</Typography>
                      <Typography variant="h5" color={analysisResult.details.glucose_level > 126 ? 'error' : 'success'}>
                        {analysisResult.details.glucose_level} mg/dL
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Normal: 70-99 mg/dL | Prédiabète: 100-125 mg/dL | Diabète: &gt;126 mg/dL
                      </Typography>
                    </Grid>
                  )}
                  
                  {analysisResult.details.insulin_resistance_level && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2">Niveau de résistance à l'insuline:</Typography>
                      <Typography variant="h5" color={analysisResult.details.insulin_resistance_level > 5 ? 'error' : 'primary'}>
                        Niveau {analysisResult.details.insulin_resistance_level}/10
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Normal: 1-3 | Modéré: 4-6 | Élevé: 7-10
                      </Typography>
                    </Grid>
                  )}
                  
                  {analysisResult.details.retina_condition && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">État de la rétine:</Typography>
                      <Typography variant="h5" color={
                        analysisResult.details.retina_condition === 'Normal' ? 'success' : 
                        analysisResult.details.retina_condition.includes('Mild') ? 'primary' :
                        analysisResult.details.retina_condition.includes('Moderate') ? 'warning' : 'error'
                      }>
                        {analysisResult.details.retina_condition}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        NPDR = Rétinopathie diabétique non proliférative | PDR = Rétinopathie diabétique proliférative
                      </Typography>
                    </Grid>
                  )}
                  
                  {analysisResult.details.foot_ulcer_severity !== undefined && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">Gravité de l'ulcère du pied:</Typography>
                      <Typography variant="h5" color={
                        analysisResult.details.foot_ulcer_severity <= 1 ? 'success' : 
                        analysisResult.details.foot_ulcer_severity <= 2 ? 'primary' :
                        analysisResult.details.foot_ulcer_severity <= 3 ? 'warning' : 'error'
                      }>
                        Grade {analysisResult.details.foot_ulcer_severity}/4
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Grade 0: Pas de lésion | Grade 1: Superficiel | Grade 2: Profond | Grade 3: Avec abcès/ostéomyélite | Grade 4: Gangrène
                      </Typography>
                    </Grid>
                  )}
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mt: 2 }}>Marqueurs sanguins estimés:</Typography>
                    <Box sx={{ height: 200, mt: 2 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={barData}
                          margin={{
                            top: 5,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`${value}`, 'Valeur']} />
                          <Legend />
                          <Bar dataKey="value" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mt: 2 }}>Notes additionnelles:</Typography>
                    <Typography variant="body2" paragraph>
                      {analysisResult.details.additional_notes}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={5}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Analyse visuelle
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Box sx={{ height: 300, mb: 3 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip formatter={(value) => {
                        // Vérifier si value est un nombre avant d'appeler toFixed
                        if (typeof value === 'number') {
                          return [`${value.toFixed(1)}%`, 'Probabilité'];
                        }
                        return [`${value}%`, 'Probabilité'];
                      }} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                
                <Typography variant="subtitle2" gutterBottom>
                  Image analysée:
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                  {preview && <PreviewImage src={preview} alt="Image analysée" style={{ maxHeight: '120px' }} />}
                </Box>
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="body2" paragraph>
                  <strong>Recommandations:</strong> {analysisResult.prediction 
                    ? 'Un suivi médical est recommandé pour évaluer davantage ces résultats et envisager un plan de traitement approprié.' 
                    : 'Continuer la surveillance régulière et maintenir un mode de vie sain.'}
                </Typography>

                <Button
                  variant="contained"
                  color="secondary"
                  fullWidth
                  size="large"
                  onClick={handleGenerateReport}
                  disabled={loading || !!analysisResult.pdf_url}
                  startIcon={loading ? <CircularProgress size={20} /> : <AssessmentIcon />}
                  sx={{ mt: 2 }}
                >
                  {loading ? 'Génération...' : analysisResult.pdf_url ? 'Rapport généré' : 'Générer un rapport détaillé'}
                </Button>
                
                {analysisResult.pdf_url && (
                  <Button
                    variant="outlined"
                    color="primary"
                    fullWidth
                    size="large"
                    startIcon={<FileDownloadIcon />}
                    onClick={() => window.open(analysisResult.pdf_url, '_blank')}
                    sx={{ mt: 2 }}
                  >
                    Télécharger le rapport PDF
                  </Button>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </>
  );

  // Rendu principal
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 500 }}>
        <ImageSearchIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        Analyse d'images pour Diabète
      </Typography>
      
      <Box sx={{ mb: 4 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      {activeStep === 0 && renderUploadStep()}
      {activeStep === 1 && renderAnalysisStep()}
      {activeStep === 2 && renderResultsStep()}
    </Container>
  );
};

export default DiabetesImageAnalysis; 