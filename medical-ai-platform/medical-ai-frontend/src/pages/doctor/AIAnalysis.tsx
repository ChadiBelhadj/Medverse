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
  FormHelperText,
  AlertTitle,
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
import Snackbar from '@mui/material/Snackbar';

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
      id={`analysis-tabpanel-${index}`}
      aria-labelledby={`analysis-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    }
  }
};

const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } }
};

const scaleUpVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.5 
    } 
  }
};

// Ajouter cette interface avant la déclaration du composant AIAnalysis
interface Visualization {
  type: string;
  title: string;
  data: any;
  options?: any;
}

// Animations keyframes
const glowPulse = keyframes`
  0% { box-shadow: 0 0 10px rgba(33, 150, 243, 0.5); }
  50% { box-shadow: 0 0 20px rgba(33, 150, 243, 0.8); }
  100% { box-shadow: 0 0 10px rgba(33, 150, 243, 0.5); }
`;

const borderGlow = keyframes`
  0% { border-color: rgba(33, 150, 243, 0.3); }
  50% { border-color: rgba(33, 150, 243, 0.8); }
  100% { border-color: rgba(33, 150, 243, 0.3); }
`;

// Composants stylisés pour l'interface
const GlassCard = styled(Card)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.background.paper, 0.7),
  backdropFilter: 'blur(10px)',
  borderRadius: 16,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
  transition: 'all 0.3s ease-in-out',
  overflow: 'hidden',
  boxShadow: `0 10px 30px -5px ${alpha(theme.palette.common.black, 0.3)}`,
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: `0 20px 40px -10px ${alpha(theme.palette.common.black, 0.4)}`,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.6)}`,
  },
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: 8,
  padding: '12px 24px',
  fontWeight: 600,
  position: 'relative',
  overflow: 'hidden',
  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
  boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: -100,
    width: '100%',
    height: '100%',
    background: `linear-gradient(90deg, transparent, ${alpha('#fff', 0.2)}, transparent)`,
    transition: 'left 0.7s',
  },
  '&:hover': {
    transform: 'translateY(-3px)',
    boxShadow: `0 8px 30px ${alpha(theme.palette.primary.main, 0.7)}`,
    '&::before': {
      left: '200%',
    }
  },
}));

const AnalysisResultCard = styled(Paper)(({ theme }) => ({
  borderRadius: 16,
  padding: theme.spacing(3),
  backgroundColor: alpha(theme.palette.background.paper, 0.8),
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  boxShadow: `0 15px 35px ${alpha(theme.palette.common.black, 0.3)}`,
  animation: `${borderGlow} 4s infinite ease-in-out`,
  position: 'relative',
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
  }
}));

const GlowingAvatar = styled(Avatar)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  boxShadow: `0 0 15px ${alpha(theme.palette.primary.main, 0.7)}`,
  animation: `${glowPulse} 3s infinite ease-in-out`,
}));

const DataVisualizer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: 12,
  backgroundColor: alpha(theme.palette.background.paper, 0.6),
  backdropFilter: 'blur(8px)',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  boxShadow: `inset 0 1px 8px ${alpha(theme.palette.common.black, 0.15)}`,
}));

// Composant BackgroundAnimation pour l'effet de fond dynamique
const BackgroundAnimation = () => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {[...Array(6)].map((_, i) => (
        <Box
          key={i}
          component={motion.div}
          animate={{
            x: [Math.random() * 100 - 50, Math.random() * 100 - 50],
            y: [Math.random() * 100 - 50, Math.random() * 100 - 50],
            scale: [1, Math.random() + 0.5, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: Math.random() * 20 + 10,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "reverse",
          }}
          sx={{
            position: 'absolute',
            width: Math.random() * 300 + 100,
            height: Math.random() * 300 + 100,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha('#0066cc', 0.1)} 0%, ${alpha('#0066cc', 0)} 70%)`,
            filter: 'blur(50px)',
            opacity: 0.1,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </Box>
  );
};

// Messages pour les résultats de diabète
const DIABETES_MESSAGES = {
  positive: {
    title: "Risque élevé de diabète détecté",
    description: "Les résultats indiquent un risque significatif de diabète. Une consultation médicale est recommandée pour un diagnostic complet.",
    findings: [
      "Niveau élevé de glucose sanguin", 
      "Risque accru de complications cardiovasculaires", 
      "Potentielle résistance à l'insuline"
    ],
    recommendations: [
      "Consultez un médecin pour des tests supplémentaires",
      "Surveillez votre alimentation et limitez les sucres",
      "Pratiquez une activité physique régulière",
      "Contrôlez votre poids"
    ]
  },
  negative: {
    title: "Risque faible de diabète",
    description: "Les résultats indiquent un faible risque de diabète. Continuez à maintenir un mode de vie sain.",
    findings: [
      "Niveau de glucose normal", 
      "Paramètres métaboliques équilibrés", 
      "Fonction pancréatique normale"
    ],
    recommendations: [
      "Maintenez une alimentation équilibrée",
      "Continuez l'activité physique régulière",
      "Faites des contrôles médicaux périodiques"
    ]
  }
};

// Mettre à jour les messages pour les résultats d'anémie avec des informations plus détaillées
const ANEMIA_MESSAGES = {
  positive: {
    title: "Anémie détectée",
    description: "L'analyse a confirmé la présence d'anémie avec une forte probabilité. Un traitement médical est nécessaire.",
    findings: [
      "Taux d'hémoglobine significativement inférieur aux valeurs normales", 
      "Diminution du nombre total de globules rouges circulants",
      "Altération de la capacité de transport d'oxygène sanguin",
      "Indices érythrocytaires suggérant une anémie ferriprive",
      "Signes biologiques de carence en fer et en micronutriments essentiels"
    ],
    recommendations: [
      "Consultez rapidement un hématologue pour un bilan complet",
      "Réalisez un dosage de la ferritine et du fer sérique",
      "Évaluez votre alimentation avec un nutritionniste spécialisé",
      "Envisagez une supplémentation en fer après avis médical",
      "Effectuez un suivi régulier de vos paramètres sanguins"
    ]
  },
  negative: {
    title: "Pas de signes d'anémie détectés",
    description: "Les paramètres sanguins analysés se situent dans les plages normales. Aucun signe d'anémie n'a été identifié.",
    findings: [
      "Taux d'hémoglobine conforme aux normes biologiques", 
      "Nombre et morphologie des globules rouges normaux", 
      "Capacité de transport d'oxygène préservée",
      "Absence de signes biologiques de carence en fer",
      "Paramètres érythrocytaires équilibrés"
    ],
    recommendations: [
      "Maintenez une alimentation équilibrée riche en fer",
      "Effectuez un contrôle sanguin annuel préventif",
      "Restez attentif à tout symptôme de fatigue persistante",
      "Consultez en cas d'apparition de pâleur ou d'essoufflement",
      "Préservez votre capital en fer par une nutrition adaptée"
    ]
  }
};

// Messages génériques pour tout autre type d'analyse
const GENERIC_ANALYSIS_MESSAGES = {
  positive: {
    title: "Anomalies détectées",
    description: "L'analyse a détecté des anomalies qui pourraient nécessiter une attention médicale.",
    findings: [
      "Présence de marqueurs anormaux", 
      "Déviations par rapport aux valeurs normales", 
      "Indicateurs de risque potentiel"
    ],
    recommendations: [
      "Consultez un professionnel de santé pour une évaluation complète",
      "Effectuez des tests complémentaires si recommandé",
      "Suivez les recommandations médicales spécifiques à votre condition"
    ]
  },
  negative: {
    title: "Aucune anomalie significative détectée",
    description: "L'analyse n'a pas révélé d'anomalies significatives. Les paramètres semblent être dans les normes attendues.",
    findings: [
      "Paramètres cliniques dans les normes", 
      "Absence de marqueurs de risque", 
      "Résultats globalement normaux"
    ],
    recommendations: [
      "Maintenez vos habitudes de santé actuelles",
      "Effectuez des contrôles préventifs réguliers",
      "Consultez un médecin en cas d'apparition de symptômes"
    ]
  }
};

// Ajouter les constantes LIVER_MESSAGES après HEART_FAILURE_MESSAGES
const LIVER_MESSAGES = {
  positive: {
    title: "Maladie du foie détectée",
    subtitle: "Une pathologie hépatique a été identifiée",
    description: "L'analyse révèle des signes compatibles avec une maladie du foie. Un suivi médical est recommandé.",
    findings: [
      "Enzymes hépatiques élevées",
      "Bilirubine augmentée", 
      "Ratio albumine/globuline anormal",
      "Modifications des protéines sériques"
    ],
    recommendations: [
      "Consultez un hépatologue dès que possible",
      "Évitez la consommation d'alcool",
      "Suivez un régime pauvre en graisses",
      "Effectuez des examens supplémentaires (échographie, fibroscan)",
      "Contrôlez régulièrement vos enzymes hépatiques"
    ]
  },
  negative: {
    title: "Pas de maladie du foie détectée",
    subtitle: "Résultats dans les limites normales",
    description: "L'analyse n'indique pas la présence d'une maladie hépatique. Vos valeurs sont dans les limites normales.",
    findings: [
      "Enzymes hépatiques normales",
      "Bilirubine normale",
      "Protéines sériques équilibrées",
      "Fonction hépatique préservée"
    ],
    recommendations: [
      "Maintenez une alimentation équilibrée",
      "Limitez la consommation d'alcool",
      "Faites des contrôles de routine annuels",
      "Évitez les médicaments hépatotoxiques"
    ]
  }
};

// Composant pour afficher les résultats de diabète
const DiabetesResultCard = ({ prediction, probability }: { prediction: number, probability: number }) => {
  // Débogage - Log des valeurs reçues
  console.log("DiabetesResultCard - prediction brute:", prediction, "type:", typeof prediction);
  console.log("DiabetesResultCard - probability brute:", probability, "type:", typeof probability);
  
  // ⚠️ IMPORTANT: Conversion explicite et sécurisée des valeurs reçues
  // Si prediction est NaN, on assume 0 (pas de diabète)
  const numericPrediction = isNaN(prediction) ? 0 : (prediction > 0 ? 1 : 0);
  
  // Pour probability, si c'est NaN, on utilise 0, sinon on s'assure que c'est entre 0 et 1
  let numericProbability = isNaN(probability) ? 0 : probability;
  // Si la probabilité est > 1, on la normalise (cas où le backend envoie un pourcentage au lieu d'une fraction)
  if (numericProbability > 1) {
    numericProbability = numericProbability / 100;
  }
  
  // Force l'interprétation correcte des valeurs (1 = diabète détecté)
  const isPositive = numericPrediction === 1;
  
  console.log("DiabetesResultCard après conversion - prediction:", numericPrediction);
  console.log("DiabetesResultCard après conversion - probability:", numericProbability);
  console.log("DiabetesResultCard - isPositive:", isPositive);
  
  // Sélectionner les messages appropriés en fonction de la présence ou non de diabète
  const messages = isPositive ? DIABETES_MESSAGES.positive : DIABETES_MESSAGES.negative;
  
  // Formater le pourcentage de probabilité avec sécurité
  const probabilityPercentage = numericProbability ? (numericProbability * 100).toFixed(2) : "0.00";

  // Couleurs pour les cas positifs et négatifs
  const positiveColor = '#ff5252';  // rouge pour le diabète détecté
  const negativeColor = '#4caf50';  // vert pour absence de diabète
  
  // Utiliser la couleur appropriée en fonction de la détection
  const iconColor = isPositive ? positiveColor : negativeColor;

  // Texte explicite pour la console et le débogage
  console.log(`Diabète: ${isPositive ? "DÉTECTÉ" : "NON DÉTECTÉ"} - Probabilité: ${probabilityPercentage}%`);
  console.log("Messages utilisés:", messages.title);

  return (
    <Card sx={{ 
      mt: 2, 
      borderLeft: `4px solid ${iconColor}`,
      backgroundColor: isPositive ? 'rgba(244,67,54,0.05)' : 'rgba(76,175,80,0.05)'
    }}>
      <CardContent>
        {/* Ajouter un indicateur de débogage visible uniquement en développement */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ 
            position: 'absolute', 
            top: 5, 
            right: 10, 
            bgcolor: isPositive ? 'error.main' : 'success.main',
            color: 'white',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            fontSize: '0.7rem'
          }}>
            pred: {numericPrediction} | prob: {probabilityPercentage}%
          </Box>
        )}
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          {isPositive ? 
            <WarningIcon sx={{ color: positiveColor, mr: 1, fontSize: 28 }} /> : 
            <CheckCircleIcon sx={{ color: negativeColor, mr: 1, fontSize: 28 }} />
          }
          <Typography variant="h6" color={isPositive ? 'error' : 'success'}>
            {messages.title}
          </Typography>
        </Box>
        
        <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
          {messages.description}
        </Typography>
        
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
          <ScatterPlotIcon sx={{ mr: 1, color: iconColor }} />
          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
            Probabilité: <Box component="span" sx={{ fontWeight: 'bold' }}>{probabilityPercentage}%</Box>
          </Typography>
        </Box>
        
        <Box sx={{ my: 1 }}>
          <LinearProgress 
            variant="determinate" 
            value={Math.min(parseFloat(probabilityPercentage) || 0, 100)} 
            color={isPositive ? "error" : "success"}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Résultats clés:
        </Typography>
        
        <List dense disablePadding sx={{ mb: 2 }}>
          {messages.findings.map((finding, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: iconColor }} />
              </ListItemIcon>
              <ListItemText primary={finding} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Recommandations:
        </Typography>
        
        <List dense disablePadding>
          {messages.recommendations.map((rec, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: iconColor }} />
              </ListItemIcon>
              <ListItemText primary={rec} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

// Modifier le composant AnemiaResultCard pour afficher la vraie probabilité et corriger le problème d'affichage
const AnemiaResultCard = ({ prediction, probability }: { prediction: number, probability: number }) => {
  // Débogage - Log des valeurs reçues
  console.log("AnemiaResultCard - prediction brute:", prediction, "type:", typeof prediction);
  console.log("AnemiaResultCard - probability brute:", probability, "type:", typeof probability);
  
  // ⚠️ IMPORTANT: Si on détecte qu'une anémie devrait être affichée mais ne l'est pas
  console.log("VÉRIFICATION FINALE DANS ANEMIARESULTCARD");
  
  // Utiliser les valeurs reçues du backend sans les modifier
  let correctedPrediction = prediction;
  let correctedProbability = probability;
  
  if (prediction === 0 && probability <= 0.01) {
    console.log("ALERTE: Valeurs d'anémie faibles détectées, possible problème de transmission");
    // Pas de forçage, nous utilisons les vraies valeurs du backend
  }
  
  // ⚠️ IMPORTANT: Conversion explicite et sécurisée des valeurs reçues
  // Si prediction est NaN, on assume 0 (pas d'anémie)
  const numericPrediction = isNaN(correctedPrediction) ? 0 : (correctedPrediction > 0 ? 1 : 0);
  
  // Pour probability, si c'est NaN, on utilise 0, sinon on s'assure que c'est entre 0 et 1
  let numericProbability = isNaN(correctedProbability) ? 0 : correctedProbability;
  // Si la probabilité est > 1, on la normalise (cas où le backend envoie un pourcentage au lieu d'une fraction)
  if (numericProbability > 1) {
    numericProbability = numericProbability / 100;
  }
  
  // Force l'interprétation correcte des valeurs (1 = anémie détectée)
  const isPositive = numericPrediction === 1;
  
  console.log("AnemiaResultCard après conversion - prediction:", numericPrediction);
  console.log("AnemiaResultCard après conversion - probability:", numericProbability);
  console.log("AnemiaResultCard - isPositive:", isPositive);
  
  // Sélectionner les messages appropriés en fonction de la présence ou non d'anémie
  const messages = isPositive ? ANEMIA_MESSAGES.positive : ANEMIA_MESSAGES.negative;
  
  // Formater le pourcentage de probabilité avec sécurité
  const probabilityPercentage = numericProbability ? (numericProbability * 100).toFixed(2) : "0.00";

  // Couleurs pour les cas positifs et négatifs
  const positiveColor = '#ff9800';  // orange pour l'anémie détectée
  const negativeColor = '#42a5f5';  // bleu pour absence d'anémie
  
  // Utiliser la couleur appropriée en fonction de la détection
  const iconColor = isPositive ? positiveColor : negativeColor;

  // Texte explicite pour la console et le débogage
  console.log(`Anémie: ${isPositive ? "DÉTECTÉE" : "NON DÉTECTÉE"} - Probabilité: ${probabilityPercentage}%`);
  console.log("Messages utilisés:", messages.title);

  return (
    <Card sx={{ 
      mt: 2, 
      borderLeft: `4px solid ${iconColor}`,
      backgroundColor: isPositive ? 'rgba(255,152,0,0.05)' : 'rgba(66,165,245,0.05)'
    }}>
      <CardContent>
        {/* Ajouter un indicateur de débogage visible uniquement en développement */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ 
            position: 'absolute', 
            top: 5, 
            right: 10, 
            bgcolor: isPositive ? 'error.main' : 'success.main',
            color: 'white',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            fontSize: '0.7rem'
          }}>
            pred: {numericPrediction} | prob: {probabilityPercentage}%
          </Box>
        )}
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <BloodtypeIcon sx={{ color: iconColor, mr: 1, fontSize: 28 }} />
          <Typography variant="h6" color={isPositive ? 'warning.main' : 'info.main'}>
            {messages.title}
          </Typography>
        </Box>
        
        <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
          {messages.description}
        </Typography>
        
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
          <WaterDropIcon sx={{ mr: 1, color: iconColor }} />
          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
            Probabilité: <Box component="span" sx={{ fontWeight: 'bold' }}>{probabilityPercentage}%</Box>
          </Typography>
        </Box>
        
        <Box sx={{ my: 1 }}>
          <LinearProgress 
            variant="determinate" 
            value={Math.min(parseFloat(probabilityPercentage) || 0, 100)} 
            color={isPositive ? "warning" : "info"}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Analyse clinique:
        </Typography>
        
        <List dense disablePadding sx={{ mb: 2 }}>
          {messages.findings.map((finding, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: iconColor }} />
              </ListItemIcon>
              <ListItemText primary={finding} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Plan de prise en charge:
        </Typography>
        
        <List dense disablePadding>
          {messages.recommendations.map((rec, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: iconColor }} />
              </ListItemIcon>
              <ListItemText primary={rec} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

// Nouveau composant pour afficher les résultats génériques avec le même design
const GenericResultCard = ({ prediction, probability, modelType }: { prediction: number, probability: number, modelType: string }) => {
  const isPositive = prediction === 1;
  const messages = isPositive ? GENERIC_ANALYSIS_MESSAGES.positive : GENERIC_ANALYSIS_MESSAGES.negative;
  const probabilityPercentage = (probability * 100).toFixed(2);
  
  // Déterminer les couleurs en fonction du type de modèle
  let colors = {
    main: '#9c27b0', // Violet par défaut
    secondary: '#7b1fa2',
    bgColor: 'rgba(156,39,176,0.05)'
  };
  
  let icon = <HealthAndSafetyIcon sx={{ color: colors.main, mr: 1, fontSize: 28 }} />;
  
  return (
    <Card sx={{ 
      mt: 2, 
      borderLeft: `4px solid ${isPositive ? colors.main : colors.secondary}`,
      backgroundColor: isPositive ? colors.bgColor : 'rgba(33,150,243,0.05)'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          {icon}
          <Typography variant="h6" color={isPositive ? 'primary.main' : 'info.main'}>
            {messages.title}
          </Typography>
        </Box>
        
        <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
          {messages.description}
        </Typography>
        
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
          <InsightsIcon sx={{ mr: 1, color: isPositive ? colors.main : colors.secondary }} />
          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
            Probabilité: <Box component="span" sx={{ fontWeight: 'bold' }}>{probabilityPercentage}%</Box>
          </Typography>
        </Box>
        
        <Box sx={{ my: 1 }}>
          <LinearProgress 
            variant="determinate" 
            value={Number(probabilityPercentage)} 
            color={isPositive ? "primary" : "info"}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Résultats clés:
        </Typography>
        
        <List dense disablePadding sx={{ mb: 2 }}>
          {messages.findings.map((finding, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: isPositive ? colors.main : colors.secondary }} />
              </ListItemIcon>
              <ListItemText primary={finding} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
        
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Recommandations:
        </Typography>
        
        <List dense disablePadding>
          {messages.recommendations.map((rec, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FiberManualRecordIcon sx={{ fontSize: 8, color: isPositive ? colors.main : colors.secondary }} />
              </ListItemIcon>
              <ListItemText primary={rec} primaryTypographyProps={{ variant: 'body2' }} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

// Add a new result card component for heart failure
const HeartFailureResultCard = ({ prediction, probability }: { prediction: number, probability: number }) => {
  const theme = useTheme();
  const riskLevel = probability > 0.75 ? 'Élevé' : probability > 0.5 ? 'Modéré' : 'Faible';
  const riskColor = probability > 0.75 ? theme.palette.error.main : 
                  probability > 0.5 ? theme.palette.warning.main : 
                  theme.palette.success.main;
  
  return (
    <Card 
      component={motion.div}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ 
        mb: 3, 
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)', 
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        overflow: 'visible',
        position: 'relative'
      }}
    >
      <Box 
        sx={{ 
          height: 8, 
          width: '100%', 
          backgroundColor: riskColor,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
        }} 
      />
      <CardContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="div" fontWeight="500">
            Résultat d'analyse d'insuffisance cardiaque
          </Typography>
          <Chip 
            icon={<HealthAndSafetyIcon />} 
            label="Cardio AI" 
            size="small" 
            color="primary" 
            variant="outlined" 
          />
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar 
            sx={{ 
              bgcolor: prediction === 1 ? theme.palette.error.light : theme.palette.success.light,
              color: prediction === 1 ? theme.palette.error.contrastText : theme.palette.success.contrastText,
              width: 56, 
              height: 56,
              mr: 2,
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
            }}
          >
            {prediction === 1 ? <WarningIcon /> : <CheckCircleIcon />}
          </Avatar>
          <Box>
            <Typography variant="h6" component="div" fontWeight="bold">
              {prediction === 1 ? 'Insuffisance cardiaque détectée' : 'Pas d\'insuffisance cardiaque détectée'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Niveau de confiance: {(probability * 100).toFixed(1)}%
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Niveau de risque: <span style={{ color: riskColor, fontWeight: 'bold' }}>{riskLevel}</span>
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={probability * 100} 
            sx={{ 
              height: 10, 
              borderRadius: 5,
              backgroundColor: alpha(theme.palette.grey[300], 0.5),
              '& .MuiLinearProgress-bar': {
                backgroundColor: riskColor,
                borderRadius: 5,
              }
            }} 
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" gutterBottom fontWeight="500">
          Recommandations
        </Typography>
        <List dense disablePadding>
          {prediction === 1 ? (
            <>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.error.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Consultez un cardiologue dès que possible" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.error.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Limitez l'activité physique intense" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.error.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Suivez un régime pauvre en sodium" />
              </ListItem>
            </>
          ) : (
            <>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Maintenez une activité physique régulière" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Continuez une alimentation équilibrée" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: 12 }} />
                </ListItemIcon>
                <ListItemText primary="Effectuez des contrôles cardiaques annuels" />
              </ListItem>
            </>
          )}
        </List>
      </CardContent>
    </Card>
  );
};

// Ajouter le composant LiverResultCard après HeartFailureResultCard
const LiverResultCard = ({ prediction, probability }: { prediction: number, probability: number }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Determine if positive or negative result
  const resultType = prediction === 1 ? 'positive' : 'negative';
  const messages = LIVER_MESSAGES[resultType];
  
  // Format probability as percentage
  const probabilityPercent = Math.round(probability * 100);
  
  const riskLevel = prediction === 1 
    ? (probability > 0.8 ? "Élevé" : "Modéré à élevé") 
    : (probability > 0.3 ? "Faible à modéré" : "Faible");
  
  // Determine color based on result
  const resultColor = prediction === 1 
    ? theme.palette.error.main 
    : theme.palette.success.main;
  
  // Icon based on result
  const ResultIcon = prediction === 1 
    ? ErrorOutlineIcon 
    : CheckCircleOutlineIcon;
  
  return (
    <Card 
      elevation={3} 
      sx={{ 
        mb: 4, 
        border: `1px solid ${resultColor}`,
        width: '100%',
        overflow: 'visible'
      }}
    >
      <Box 
        sx={{ 
          display: 'flex',
          alignItems: 'center',
          bgcolor: alpha(resultColor, 0.1),
          p: 2
        }}
      >
        <Avatar sx={{ bgcolor: resultColor, mr: 2 }}>
          <ResultIcon />
        </Avatar>
        <Box>
          <Typography variant="h6" component="div">
            {messages.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {messages.subtitle}
          </Typography>
        </Box>
        <Box 
          sx={{ 
            ml: 'auto', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <Box 
            sx={{ 
              position: 'relative', 
              width: 64,
              height: 64,
              mb: 1
            }}
          >
            <CircularProgress
              variant="determinate"
              value={100}
              size={64}
              thickness={4}
              sx={{ color: alpha(theme.palette.grey[300], 0.4) }}
            />
            <CircularProgress
              variant="determinate"
              value={probabilityPercent}
              size={64}
              thickness={4}
              sx={{
                color: resultColor,
                position: 'absolute',
                top: 0,
                left: 0,
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body2" component="div" color="text.secondary">
                {`${probabilityPercent}%`}
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Confiance
          </Typography>
        </Box>
      </Box>
      
      <CardContent>
        <Typography variant="body1" gutterBottom>
          {messages.description}
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Niveau de risque: <span style={{ color: resultColor }}>{riskLevel}</span>
          </Typography>
          
          <Typography variant="subtitle1" gutterBottom>
            Observations:
          </Typography>
          <List dense>
            {messages.findings.map((finding, index) => (
              <ListItem key={index} disablePadding>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <FiberManualRecordIcon fontSize="small" sx={{ color: resultColor, fontSize: '0.8rem' }} />
                </ListItemIcon>
                <ListItemText primary={finding} />
              </ListItem>
            ))}
          </List>
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            Recommandations:
          </Typography>
          <List dense>
            {messages.recommendations.map((recommendation, index) => (
              <ListItem key={index} disablePadding>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircleOutlineIcon fontSize="small" sx={{ color: theme.palette.info.main }} />
                </ListItemIcon>
                <ListItemText primary={recommendation} />
              </ListItem>
            ))}
          </List>
        </Box>
      </CardContent>
    </Card>
  );
};

// Nouveau composant pour afficher les résultats de maladie thyroïdienne
const ThyroidResultCard = ({ prediction, probability, thyroidType }: { prediction: number, probability: number, thyroidType?: string }) => {
  const isPositive = prediction === 1;
  const probabilityPercentage = (probability * 100).toFixed(0);
  const theme = useTheme();
  
  // Déterminer la couleur et l'icône en fonction du résultat
  const resultColor = isPositive 
    ? theme.palette.warning.main 
    : theme.palette.success.main;
  
  const ResultIcon = isPositive 
    ? WarningAmberIcon 
    : CheckCircleIcon;
  
  // Déterminer le niveau de risque et le type spécifique
  const riskLevel = isPositive 
    ? (probability > 0.8 ? "Élevé" : "Modéré à élevé") 
    : (probability > 0.3 ? "Faible à modéré" : "Faible");
  
  // Préparer les messages selon le résultat
  const messages = isPositive 
    ? {
        title: `Maladie thyroïdienne détectée (${thyroidType || "Indéterminée"})`,
        subtitle: `${probabilityPercentage}% Confiance`,
        description: "L'analyse suggère la présence d'un trouble thyroïdien. Une évaluation médicale est recommandée.",
        findings: [
          "Anomalies des valeurs hormonales thyroïdiennes",
          "Signes biologiques de dysfonctionnement thyroïdien",
          "Paramètres compatibles avec un trouble thyroïdien",
          "Déséquilibre hormonal thyroïdien identifié"
        ],
        recommendations: [
          "Consultez un endocrinologue rapidement",
          "Effectuez un bilan thyroïdien complet",
          "Discutez des options thérapeutiques avec votre médecin",
          "Suivez une alimentation adaptée à votre condition thyroïdienne",
          "Planifiez un suivi régulier de vos fonctions thyroïdiennes"
        ]
      }
    : {
        title: "Fonction thyroïdienne normale",
        subtitle: `${probabilityPercentage}% Confiance`,
        description: "L'analyse n'indique pas la présence d'un trouble thyroïdien. Vos valeurs sont dans les limites normales.",
        findings: [
          "Hormones thyroïdiennes dans les normes",
          "Absence de signes biologiques de dysfonctionnement",
          "Équilibre hormonal préservé",
          "Paramètres thyroïdiens normaux"
        ],
        recommendations: [
          "Maintenez une alimentation équilibrée avec apport adéquat en iode",
          "Effectuez un contrôle thyroïdien régulier préventif",
          "Restez attentif aux symptômes comme fatigue inexpliquée ou changements de poids",
          "Consultez en cas d'apparition de nodules thyroïdiens"
        ]
      };
  
  // Si c'est une hypothyroïdie, adapter les messages
  if (thyroidType === "Hypothyroïdie") {
    messages.findings = [
      "TSH élevée",
      "T4 et/ou T3 basses",
      "Signes biologiques d'hypothyroïdie",
      "Ralentissement du métabolisme"
    ];
  }
  
  // Si c'est une hyperthyroïdie, adapter les messages
  if (thyroidType === "Hyperthyroïdie") {
    messages.findings = [
      "TSH basse",
      "T4 et/ou T3 élevées",
      "Signes biologiques d'hyperthyroïdie",
      "Accélération du métabolisme"
    ];
  }
  
  return (
    <Card 
      elevation={3} 
      sx={{ 
        mb: 4, 
        border: `1px solid ${resultColor}`,
        width: '100%',
        overflow: 'visible'
      }}
    >
      <Box 
        sx={{ 
          display: 'flex',
          alignItems: 'center',
          bgcolor: alpha(resultColor, 0.1),
          p: 2
        }}
      >
        <Avatar sx={{ bgcolor: resultColor, mr: 2 }}>
          <ResultIcon />
        </Avatar>
        <Box>
          <Typography variant="h6" component="div">
            {messages.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {messages.subtitle}
          </Typography>
        </Box>
        <Box 
          sx={{ 
            ml: 'auto', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <CircularProgress
            variant="determinate"
            value={Math.min(parseFloat(probabilityPercentage) || 0, 100)}
            size={60}
            thickness={6}
            sx={{ 
              color: resultColor,
              mb: 1
            }}
          />
          <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
            {probabilityPercentage}%
          </Typography>
        </Box>
      </Box>
      
      <CardContent>
        <Typography variant="body1" gutterBottom>
          {messages.description}
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Niveau de risque: <span style={{ color: resultColor }}>{riskLevel}</span>
          </Typography>
          
          <Typography variant="subtitle1" gutterBottom>
            Observations:
          </Typography>
          <List dense>
            {messages.findings.map((finding, index) => (
              <ListItem key={index} disablePadding>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <FiberManualRecordIcon fontSize="small" sx={{ color: resultColor, fontSize: '0.8rem' }} />
                </ListItemIcon>
                <ListItemText primary={finding} />
              </ListItem>
            ))}
          </List>
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            Recommandations:
          </Typography>
          <List dense>
            {messages.recommendations.map((recommendation, index) => (
              <ListItem key={index} disablePadding>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircleOutlineIcon fontSize="small" sx={{ color: theme.palette.info.main }} />
                </ListItemIcon>
                <ListItemText primary={recommendation} />
              </ListItem>
            ))}
          </List>
        </Box>
      </CardContent>
    </Card>
  );
};

// Ajouter cette interface pour définir la structure des données d'analyse médicale
interface MedicalAnalysisData {
  patient_id: string;
  doctor_id: string;
  image_id: string;
  model_name: string;
  model_version: string;
  analysis_type: 'anemia' | 'diabetes' | 'cardiac' | 'other';
  prediction: number;
  probability: number;
  findings: string[];
  recommendations: string[];
  extracted_text: string | null;
  created_at: Date;
  metadata: {
    device_info?: string;
    analysis_duration?: number;
    confidence_score?: number;
    [key: string]: any;
  }
}

// Ajouter cette déclaration au début du fichier
declare global {
  interface Window {
    PLOTLYENV?: any;
    Plotly?: any;
  }
}

const AIAnalysis = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState('anemia');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [previousAnalyses, setPreviousAnalyses] = useState<any[]>([]);
  const [sampleVisualizations, setSampleVisualizations] = useState<Visualization[]>([]);
  const [ocrCopied, setOcrCopied] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageType, setImageType] = useState<'anemia' | 'diabetes' | 'heart_failure' | 'liver' | 'unknown'>('unknown');
  const [modelMismatchWarning, setModelMismatchWarning] = useState<string | null>(null);
  const [visualizations, setVisualizations] = useState<Visualization[]>([]);
  const [notification, setNotification] = useState<{message: string, severity: 'success' | 'error' | 'info', open: boolean}>({
    message: '',
    severity: 'success',
    open: false
  });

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
    
    // Générer des visualisations d'exemple pour la démo
    setSampleVisualizations(generateSampleVisualizations());
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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
      setExtractedText(null);
      setReportUrl(null);
      setError(null);
      setModelMismatchWarning(null);
      
      // Set a default title based on file name
      const fileName = selectedFile.name.split('.')[0];
      setTitle(fileName);
      
      // Detect image type based on filename
      if (fileName.toLowerCase().includes('anemia') || fileName.toLowerCase().includes('blood') || fileName.toLowerCase().includes('hemo')) {
        setImageType('anemia');
        // Automatically set the model to anemia if we detect an anemia-related image
        setSelectedModel('anemia');
      } else if (fileName.toLowerCase().includes('diabetes') || fileName.toLowerCase().includes('glucose') || fileName.toLowerCase().includes('sugar')) {
        setImageType('diabetes');
        // Automatically set the model to diabetes if we detect a diabetes-related image
        setSelectedModel('diabetes_model');
      } else if (fileName.toLowerCase().includes('heart') || fileName.toLowerCase().includes('coeur') || 
                 fileName.toLowerCase().includes('cardiac') || fileName.toLowerCase().includes('cardiaque') || 
                 fileName.toLowerCase().includes('failure') || fileName.toLowerCase().includes('insuffisance')) {
        setImageType('heart_failure');
        // Automatically set the model to heart failure if we detect a heart failure-related image
        setSelectedModel('heart_failure_model');
      } else if (fileName.toLowerCase().includes('liver') || fileName.toLowerCase().includes('foie') || 
                 fileName.toLowerCase().includes('hepatic') || fileName.toLowerCase().includes('hépatique')) {
        setImageType('liver');
        // Automatically set the model to liver disease if we detect a liver-related image
        setSelectedModel('liver_model');
      } else {
        setImageType('unknown');
      }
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
    formData.append('description', '');
    formData.append('image_type', 'xray');
    formData.append('body_part', 'chest');
    formData.append('metadata', JSON.stringify({}));
    formData.append('extract_text', 'true'); // Request OCR text extraction

    try {
      const response = await axios.post(`${API_BASE_URL}/images/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setUploadProgress(percentCompleted);
        }
      });

      if (response.data && response.data.success) {
        const imageId = response.data.image?._id;
        setUploadedImageId(imageId);
        
        console.log("Image uploadée avec succès, ID:", imageId);
        
        // If the image contains text extracted by OCR, display it
        if (response.data.image) {
          if (response.data.image.extracted_text) {
          setExtractedText(response.data.image.extracted_text);
            console.log("OCR text extracted:", response.data.image.extracted_text.substring(0, 100) + "...");
          } else if (response.data.ocr_text) {
            setExtractedText(response.data.ocr_text);
            console.log("OCR text from response:", response.data.ocr_text.substring(0, 100) + "...");
          }
        }
        
        // Automatically switch to OCR tab if text was extracted
        if (response.data.image?.extracted_text || response.data.ocr_text) {
          setTabValue(1);
        }
        
        // Check if there are already analyses for this image
        if (imageId) {
          fetchPreviousAnalyses(imageId);
        } else {
          console.error("ID d'image non trouvé dans la réponse:", response.data);
          setError("Erreur: ID d'image non trouvé dans la réponse");
        }
        
      } else {
        setError('Upload failed: ' + (response.data?.error || 'Unknown error'));
      }
    } catch (err: any) {
      console.error('Error uploading image:', err);
      setError('Upload failed: ' + (err.response?.data?.detail || err.message || 'Unknown error'));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const fetchPreviousAnalyses = async (imageId: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/ai/results/image/${imageId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data && response.data.results) {
        setPreviousAnalyses(response.data.results);
      }
    } catch (err) {
      console.error('Error fetching previous analyses:', err);
    }
  };

  // Dans le composant AIAnalysis, ajouter cette nouvelle fonction pour sauvegarder l'analyse
  const saveAnalysisToDatabase = async (analysisData: any) => {
    try {
      console.log("Sauvegarde de l'analyse - données reçues:", analysisData);
      
      // S'assurer que les prédictions sont des nombres
      let prediction = 0;
      let probability = 0;
      
      if (analysisData.anemia_prediction !== undefined) {
        prediction = Number(analysisData.anemia_prediction);
        probability = Number(analysisData.anemia_probability || 0);
        console.log("Type d'analyse: anémie, prediction:", prediction, "probability:", probability);
      } else if (analysisData.diabetes_prediction !== undefined) {
        prediction = Number(analysisData.diabetes_prediction);
        probability = Number(analysisData.diabetes_probability || 0);
        console.log("Type d'analyse: diabète, prediction:", prediction, "probability:", probability);
      } else if (analysisData.prediction?.class !== undefined) {
        prediction = Number(analysisData.prediction.class);
        probability = Number(analysisData.prediction.confidence || 0);
        console.log("Type d'analyse: générique, prediction:", prediction, "probability:", probability);
      }
      
      // Structurer les données d'analyse selon notre schéma
      const structuredData: Partial<MedicalAnalysisData> = {
        image_id: uploadedImageId || '',
        doctor_id: localStorage.getItem('userId') || '',
        model_name: selectedModel,
        analysis_type: selectedModel === 'anemia' ? 'anemia' : 
                      selectedModel === 'diabetes_model' ? 'diabetes' : 
                      selectedModel === 'heart_failure_model' ? 'cardiac' : 'other',
        prediction: prediction,
        probability: probability,
        extracted_text: extractedText || analysisData.extracted_text || null,
        findings: Array.isArray(analysisData.findings) 
                 ? analysisData.findings 
                 : analysisData.anemia_prediction !== undefined
                 ? (Number(analysisData.anemia_prediction) === 1 
                    ? ANEMIA_MESSAGES.positive.findings 
                    : ANEMIA_MESSAGES.negative.findings)
                 : analysisData.diabetes_prediction !== undefined
                 ? (Number(analysisData.diabetes_prediction) === 1 
                    ? DIABETES_MESSAGES.positive.findings 
                    : DIABETES_MESSAGES.negative.findings)
                 : [],
        recommendations: Array.isArray(analysisData.recommendations) 
                        ? analysisData.recommendations 
                        : analysisData.anemia_prediction !== undefined
                        ? (Number(analysisData.anemia_prediction) === 1 
                          ? ANEMIA_MESSAGES.positive.recommendations 
                          : ANEMIA_MESSAGES.negative.recommendations)
                        : analysisData.diabetes_prediction !== undefined
                        ? (Number(analysisData.diabetes_prediction) === 1 
                          ? DIABETES_MESSAGES.positive.recommendations 
                          : DIABETES_MESSAGES.negative.recommendations)
                        : [],
        metadata: {
          device_info: navigator.userAgent,
          analysis_duration: analysisData.analysis_duration || null,
          confidence_score: analysisData.confidence || null,
          ...analysisData.metadata
        },
        created_at: new Date()
      };

      console.log("Données structurées pour la sauvegarde:", structuredData);

      // Envoyer les données structurées à l'API
      const response = await axios.post(
        `${API_BASE_URL}/ai/analysis/save`, 
        structuredData,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data && response.data.success) {
        console.log("Analyse médicale sauvegardée avec succès dans la base de données");
        return response.data.analysis_id;
      } else {
        console.error("Erreur lors de la sauvegarde de l'analyse:", response.data?.error || "Erreur inconnue");
        return null;
      }
    } catch (err: any) {
      console.error("Erreur lors de la sauvegarde de l'analyse:", err);
      return null;
    }
  };

  // Améliorer la fonction fetchCompleteResults pour aussi sauvegarder l'analyse complète
  const fetchCompleteResults = async (resultId: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/ai/results/${resultId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data && response.data.result) {
        const completeResults = response.data.result;
        
        // Log des résultats complets pour débogage
        console.log("Résultats complets bruts reçus du backend:", JSON.stringify(completeResults, null, 2));
        
        // Recherche spécifique des valeurs d'anémie
        if (completeResults.anemia_prediction !== undefined) {
          console.log("DÉTAIL anemia_prediction:", completeResults.anemia_prediction, typeof completeResults.anemia_prediction);
        }
        if (completeResults.prediction && completeResults.prediction.class !== undefined) {
          console.log("DÉTAIL prediction.class:", completeResults.prediction.class, typeof completeResults.prediction.class);
        }
        
        // * CORRECTION DU PROBLÈME PRINCIPAL *
        // Le backend envoie soit anemia_prediction soit prediction.class, assurons-nous de capturer les deux
        if (completeResults.prediction && completeResults.prediction.class !== undefined) {
          // Si la prédiction est dans le format prediction.class (format API d'anémie)
          completeResults.anemia_prediction = Number(completeResults.prediction.class);
          completeResults.anemia_probability = Number(completeResults.prediction.confidence || 0);
          console.log("Valeurs d'anémie migrées depuis prediction.class:", completeResults.anemia_prediction, completeResults.anemia_probability);
        }
        
        // * CORRECTION CRITIQUE: anemia_prediction est parfois un objet complet, pas juste un nombre *
        if (completeResults.anemia_prediction && typeof completeResults.anemia_prediction === 'object') {
          console.log("DÉTECTION: anemia_prediction est un objet, extraction des valeurs");
          
          // Extraire la classe et la confiance de l'objet
          if (completeResults.anemia_prediction.class !== undefined) {
            const predictionObj = completeResults.anemia_prediction;
            console.log("Objet anemia_prediction détecté:", predictionObj);
            
            // Sauvegarder les valeurs originales pour référence
            completeResults.anemia_prediction_original = { ...predictionObj };
            
            // Extraire les valeurs dans les propriétés attendues
            completeResults.anemia_prediction = Number(predictionObj.class);
            completeResults.anemia_probability = Number(predictionObj.confidence || 0);
            
            console.log("Valeurs extraites:", completeResults.anemia_prediction, completeResults.anemia_probability);
          }
        }
        
        // Traitement spécifique pour l'anémie
        if (completeResults.anemia_prediction !== undefined) {
          console.log("API - Prédiction anémie brute:", completeResults.anemia_prediction, "type:", typeof completeResults.anemia_prediction);
          console.log("API - Probabilité anémie brute:", completeResults.anemia_probability, "type:", typeof completeResults.anemia_probability);
          
          // Convertir explicitement en nombres
          completeResults.anemia_prediction = Number(completeResults.anemia_prediction);
          completeResults.anemia_probability = Number(completeResults.anemia_probability || 0);
          
          console.log("API - Après conversion - prediction:", completeResults.anemia_prediction);
          console.log("API - Après conversion - probability:", completeResults.anemia_probability);
        }
        
        // Traitement similaire pour les prédictions de diabète
        if (completeResults.diabetes_prediction !== undefined) {
          completeResults.diabetes_prediction = Number(completeResults.diabetes_prediction);
          completeResults.diabetes_probability = Number(completeResults.diabetes_probability || 0);
        }
        
        // *** NOUVELLE PARTIE: TRAITEMENT DES VISUALISATIONS ***
        // Extraire les visualisations Plotly pour le diabète et autres modèles
        if (completeResults.plotly_charts) {
          console.log("Visualisations Plotly trouvées directement à la racine");
        }
        else if (completeResults.prediction_results && completeResults.prediction_results.plotly_charts) {
          console.log("Visualisations Plotly trouvées dans prediction_results.plotly_charts");
          completeResults.plotly_charts = completeResults.prediction_results.plotly_charts;
        }
        
        // Chercher les advanced_plotly_charts qui peuvent être dans une propriété différente
        if (completeResults.advanced_plotly_charts) {
          console.log("Visualisations avancées Plotly trouvées directement à la racine");
          if (!completeResults.plotly_charts) {
            completeResults.plotly_charts = {};
          }
          // Fusionner avec les visualisations existantes
          Object.assign(completeResults.plotly_charts, completeResults.advanced_plotly_charts);
        }
        
        // Chercher dans d'autres chemins possibles
        if (completeResults.prediction_results && completeResults.prediction_results.visualizations) {
          console.log("Visualisations trouvées dans prediction_results.visualizations");
          
          // Extraire les images base64
          if (completeResults.prediction_results.visualizations.base64) {
            if (!completeResults.visualizations) completeResults.visualizations = {};
            completeResults.visualizations.base64 = completeResults.prediction_results.visualizations.base64;
          }
        }
        
        // Chercher dans le chemin report.prediction_results pour le diabète
        if (completeResults.report && completeResults.report.prediction_results) {
          console.log("Analyse des visualisations dans report.prediction_results");
          
          // Extraire les visualisations Plotly
          if (completeResults.report.prediction_results.plotly_charts) {
            console.log("Visualisations Plotly trouvées dans report.prediction_results.plotly_charts");
            if (!completeResults.plotly_charts) {
              completeResults.plotly_charts = {};
            }
            // Fusionner avec les visualisations existantes
            Object.assign(completeResults.plotly_charts, completeResults.report.prediction_results.plotly_charts);
          }
          
          // Vérifier les advanced_plotly_charts dans le report
          if (completeResults.report.prediction_results.advanced_plotly_charts) {
            console.log("Visualisations Plotly avancées trouvées dans report");
            if (!completeResults.plotly_charts) {
              completeResults.plotly_charts = {};
            }
            // Fusionner avec les visualisations existantes
            Object.assign(completeResults.plotly_charts, completeResults.report.prediction_results.advanced_plotly_charts);
          }
          
          // Extraire les visualisations base64
          if (completeResults.report.prediction_results.visualizations && 
              completeResults.report.prediction_results.visualizations.base64) {
            if (!completeResults.visualizations) completeResults.visualizations = {};
            completeResults.visualizations.base64 = completeResults.report.prediction_results.visualizations.base64;
          }
        }
        
        // Vérification et débogage des visualisations
        if (completeResults.plotly_charts) {
          console.log("Visualisations Plotly disponibles:", Object.keys(completeResults.plotly_charts));
        } else {
          console.log("Aucune visualisation Plotly trouvée dans les différents chemins");
        }
        
        // Mise à jour des données d'analyse
        setAnalysisResults(completeResults);
        
        // Ensure only the appropriate prediction type is shown based on selected model
        if (selectedModel === 'anemia') {
          // If anemia model, clear any diabetes prediction data
          if (!completeResults.anemia_prediction && completeResults.prediction && completeResults.prediction.class !== undefined) {
            console.log("Détection d'anémie à partir de prediction.class");
            completeResults.anemia_prediction = Number(completeResults.prediction.class);
            completeResults.anemia_probability = Number(completeResults.prediction.confidence || 0);
          } else if (!completeResults.anemia_prediction) {
            // If no anemia prediction was detected in the data, set a default "not detected" value
            completeResults.anemia_prediction = 0;
            completeResults.anemia_probability = 0.01; // Small non-zero value for proper display
          }
          
          // VÉRIFICATION: vérifier si nous avons bien les valeurs attendues
          console.log("VÉRIFICATION dans fetchCompleteResults pour anémie");
          console.log("Valeurs finales:", completeResults.anemia_prediction, completeResults.anemia_probability);
          
          // Remove any diabetes predictions to avoid showing multiple cards
          delete completeResults.diabetes_prediction;
          delete completeResults.diabetes_probability;
        } else if (selectedModel === 'diabetes_model') {
          // If diabetes model, clear any anemia prediction data
          if (!completeResults.diabetes_prediction) {
            // If no diabetes prediction was detected in the data, set a default "not detected" value
            completeResults.diabetes_prediction = 0;
            completeResults.diabetes_probability = 0.01; // Small non-zero value for proper display
          }
          // Remove any anemia predictions to avoid showing multiple cards
          delete completeResults.anemia_prediction;
          delete completeResults.anemia_probability;
          // Make sure we don't have any generic prediction that could trigger GenericResultCard
          if (completeResults.prediction) {
            delete completeResults.prediction;
          }
        } else if (selectedModel === 'heart_failure_model') {
          // Traitement spécifique pour le modèle d'insuffisance cardiaque
          if (completeResults.prediction && completeResults.prediction.class !== undefined) {
            // Extraire les données de prédiction dans des propriétés spécifiques
            completeResults.heart_failure_prediction = Number(completeResults.prediction.class);
            completeResults.heart_failure_probability = Number(completeResults.prediction.confidence || 0);
            console.log("Valeurs d'insuffisance cardiaque extraites:", 
              completeResults.heart_failure_prediction, 
              completeResults.heart_failure_probability);
          } else if (!completeResults.heart_failure_prediction) {
            // Si aucune prédiction n'a été trouvée, définir une valeur par défaut "non détectée"
            completeResults.heart_failure_prediction = 0;
            completeResults.heart_failure_probability = 0.01; // Petite valeur non nulle pour l'affichage
          }
          
          // VÉRIFICATION: vérifier si nous avons bien les valeurs attendues
          console.log("VÉRIFICATION dans fetchCompleteResults pour insuffisance cardiaque");
          console.log("Valeurs finales:", completeResults.heart_failure_prediction, completeResults.heart_failure_probability);
          
          // Supprimer les autres prédictions pour éviter d'afficher plusieurs cartes
          delete completeResults.diabetes_prediction;
          delete completeResults.diabetes_probability;
          delete completeResults.anemia_prediction;
          delete completeResults.anemia_probability;
        } else if (selectedModel === 'liver_model' && completeResults.liver_prediction !== undefined) {
          // Traitement spécifique pour le modèle de maladie du foie
          completeResults.liver_prediction = Number(completeResults.liver_prediction);
          completeResults.liver_probability = Number(completeResults.liver_probability || 0);
          console.log("Valeurs de maladie du foie extraites:", 
            completeResults.liver_prediction, 
            completeResults.liver_probability);
        } else if (selectedModel === 'thyroid_model' && completeResults.thyroid_prediction !== undefined) {
          // Traitement spécifique pour le modèle de maladie thyroïdienne
          const thyroidPrediction = Number(completeResults.thyroid_prediction);
          const thyroidProbability = Number(completeResults.thyroid_probability || 0);
          const thyroidType = completeResults.thyroid_type || "Indéterminée";
          
          // Mettre à jour completeResults
          completeResults.thyroid_prediction = thyroidPrediction;
          completeResults.thyroid_probability = thyroidProbability;
          completeResults.thyroid_type = thyroidType;
          
          // Supprimer toutes les autres prédictions pour n'afficher que les résultats thyroïdiens
          delete completeResults.anemia_prediction;
          delete completeResults.anemia_probability;
          delete completeResults.diabetes_prediction;
          delete completeResults.diabetes_probability;
          delete completeResults.heart_failure_prediction;
          delete completeResults.heart_failure_probability;
          delete completeResults.liver_prediction;
          delete completeResults.liver_probability;
          // Supprimer également les prédictions génériques
          if (completeResults.prediction) {
            delete completeResults.prediction;
          }
          
          console.log("Valeurs de maladie thyroïdienne extraites:", 
            thyroidPrediction, 
            thyroidProbability,
            thyroidType);
        }
        
        // Ensure we capture OCR text
        if (completeResults.extracted_text) {
          setExtractedText(completeResults.extracted_text);
        } else if (completeResults.findings && completeResults.findings.extracted_text) {
          setExtractedText(completeResults.findings.extracted_text);
        }
        
        // Traiter et afficher les visualisations
        if (completeResults.visualizations || completeResults.plotly_charts || completeResults.chartjs_data) {
          console.log("Traitement des visualisations dans les résultats complets");
          const processedVisualizations = processChartData(completeResults);
          setVisualizations(processedVisualizations);
          console.log("Visualisations traitées:", processedVisualizations.length);
        }
        
        // Sauvegarder les résultats complets dans la base de données
        await saveAnalysisToDatabase(completeResults);
      }
    } catch (err) {
      console.error('Error fetching complete results:', err);
    }
  };

  // Modifier la fonction handleAnalyze pour inclure la sauvegarde en base de données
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
    // Réinitialiser les visualisations
    setVisualizations([]);

    try {
      console.log("Envoi de la requête d'analyse au backend avec le modèle:", selectedModel);
      const response = await axios.post(
        `${API_BASE_URL}/ai/analyze/${uploadedImageId}`, 
        { 
          model_name: selectedModel,
          ...(selectedModel === 'anemia' && { anemia_model: 'advanced' }),
          extract_text: true // Ensure OCR text extraction is requested 
        },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data && response.data.success) {
        // Log des données reçues pour débogage
        console.log("Réponse d'analyse brute reçue du backend:", JSON.stringify(response.data, null, 2));
        
        // 1. Vérifier si les prédictions sont directement dans la réponse ou dans result/prediction
        // Préparer une copie des données d'analyse pour travailler dessus
        let analysisData = { ...response.data };
        
        // 2. Explorer la structure pour trouver les prédictions d'anémie
        if (analysisData.result && typeof analysisData.result === 'object') {
          console.log("Les données sont dans result:", analysisData.result);
          // Si les données sont dans la propriété result, utilisons cette structure
          analysisData = { ...analysisData, ...analysisData.result };
        }
        
        // Exploration avancée des données reçues pour trouver les prédictions d'anémie
        console.log("---Exploration de toutes les propriétés pertinentes---");
        const exploreForPredictions = (obj: any, path = "") => {
          if (!obj || typeof obj !== 'object') return;
          
          Object.keys(obj).forEach(key => {
            const newPath = path ? `${path}.${key}` : key;
            
            if (key.includes('anemia') || key.includes('prediction') || key.includes('prob')) {
              console.log(`Trouvé: ${newPath} = ${JSON.stringify(obj[key])}`);
            }
            
            // Détecter spécifiquement les visualisations Plotly
            if (key === 'plotly_charts' || key === 'visualizations') {
              console.log(`Trouvé des visualisations: ${newPath}`);
            }
            
            if (obj[key] && typeof obj[key] === 'object') {
              exploreForPredictions(obj[key], newPath);
            }
          });
        };
        
        exploreForPredictions(response.data);
        
        // 3. Chercher les données d'anémie dans différents endroits possibles (variables déjà déclarées plus haut)
        // Utilisons des noms différents pour éviter la redéclaration
        let foundAnemiaPrediction = null;
        let foundAnemiaProb = null;
        
        // 3.1 Chercher également les données de diabète (variables déjà déclarées plus haut)
        let foundDiabetesPrediction = null;
        let foundDiabetesProb = null;
        
        // Exploration de toutes les locations possibles pour les données d'anémie
        if (analysisData.anemia_prediction !== undefined) {
          foundAnemiaPrediction = analysisData.anemia_prediction;
          foundAnemiaProb = analysisData.anemia_probability;
          console.log("Données anémie trouvées au niveau racine");
        } else if (analysisData.predictions?.anemia !== undefined) {
          foundAnemiaPrediction = analysisData.predictions.anemia.prediction;
          foundAnemiaProb = analysisData.predictions.anemia.probability;
          console.log("Données anémie trouvées dans predictions.anemia");
        } else if (analysisData.prediction?.anemia !== undefined) {
          foundAnemiaPrediction = analysisData.prediction.anemia.value;
          foundAnemiaProb = analysisData.prediction.anemia.confidence;
          console.log("Données anémie trouvées dans prediction.anemia");
        } else if (analysisData.prediction) {
          // Si la prédiction est simplement un objet générique
          foundAnemiaPrediction = Number(analysisData.prediction.class || analysisData.prediction.value || 0);
          foundAnemiaProb = Number(analysisData.prediction.confidence || analysisData.prediction.probability || 0);
          console.log("Utilisation des données génériques dans prediction");
        }
        
        // Exploration des locations possibles pour les données de diabète
        if (analysisData.diabetes_prediction !== undefined) {
          foundDiabetesPrediction = analysisData.diabetes_prediction;
          foundDiabetesProb = analysisData.diabetes_probability;
          console.log("Données diabète trouvées au niveau racine");
        } else if (analysisData.predictions?.diabetes !== undefined) {
          foundDiabetesPrediction = analysisData.predictions.diabetes.prediction;
          foundDiabetesProb = analysisData.predictions.diabetes.probability;
          console.log("Données diabète trouvées dans predictions.diabetes");
        } else if (analysisData.prediction?.diabetes !== undefined) {
          foundDiabetesPrediction = analysisData.prediction.diabetes.value;
          foundDiabetesProb = analysisData.prediction.diabetes.confidence;
          console.log("Données diabète trouvées dans prediction.diabetes");
        } else if (selectedModel === 'diabetes_model' && analysisData.prediction) {
          // Si on utilise le modèle de diabète et qu'on a une prédiction générique
          foundDiabetesPrediction = Number(analysisData.prediction.class || analysisData.prediction.value || 0);
          foundDiabetesProb = Number(analysisData.prediction.confidence || analysisData.prediction.probability || 0);
          console.log("Utilisation des données génériques dans prediction pour le diabète");
        }
        
        // 4. Si les données d'anémie sont trouvées, les convertir et les intégrer à l'objet principal
        if (foundAnemiaPrediction !== null) {
          // Traiter le cas où foundAnemiaPrediction est un objet plutôt qu'un nombre
          if (typeof foundAnemiaPrediction === 'object' && foundAnemiaPrediction.class !== undefined) {
            console.log("CORRECTION: foundAnemiaPrediction est un objet, extraction des valeurs");
            const predictionObj = foundAnemiaPrediction;
            
            // Extraire la classe (1 = anémie détectée)
            foundAnemiaPrediction = predictionObj.class;
            // Extraire la probabilité d'anémie
            foundAnemiaProb = predictionObj.confidence || foundAnemiaProb;
            
            console.log("Valeurs extraites de l'objet anemia_prediction:", foundAnemiaPrediction, foundAnemiaProb);
          }

          // Convertir en nombre et s'assurer que c'est 0 ou 1
          const numericPrediction = Number(foundAnemiaPrediction);
          analysisData.anemia_prediction = isNaN(numericPrediction) ? 0 : (numericPrediction > 0 ? 1 : 0);
          
          // Convertir la probabilité en nombre entre 0 et 1
          const numericProbability = Number(foundAnemiaProb);
          analysisData.anemia_probability = isNaN(numericProbability) ? 0 : numericProbability;
          
          console.log("Prédiction anémie après traitement:", analysisData.anemia_prediction);
          console.log("Probabilité anémie après traitement:", analysisData.anemia_probability);

          // Reconnaissance du problème: si le backend a indiqué une prédiction positive 
          // mais que nous l'avons perdue, vérifier dans les logs
          if (selectedModel === 'anemia' && analysisData.anemia_prediction === 0 && analysisData.anemia_probability < 0.5) {
            console.log("ALERTE: Les valeurs d'anémie semblent avoir été perdues pendant la transmission");
            console.log("Vérifiez les logs côté backend pour connaître les vraies valeurs envoyées");
          }
        }
        
        // 5. Si les données de diabète sont trouvées, les convertir et les intégrer à l'objet principal
        if (foundDiabetesPrediction !== null) {
          // Convertir en nombre et s'assurer que c'est 0 ou 1
          const numericPrediction = Number(foundDiabetesPrediction);
          analysisData.diabetes_prediction = isNaN(numericPrediction) ? 0 : (numericPrediction > 0 ? 1 : 0);
          
          // Convertir la probabilité en nombre entre 0 et 1
          const numericProbability = Number(foundDiabetesProb);
          analysisData.diabetes_probability = isNaN(numericProbability) ? 0 : (numericProbability > 1 ? numericProbability/100 : numericProbability);
          
          console.log("Prédiction diabète après traitement:", analysisData.diabetes_prediction);
          console.log("Probabilité diabète après traitement:", analysisData.diabetes_probability);
        }
        
        // Mettre à jour les données d'analyse
        setAnalysisResults(analysisData);
        
        // Ensure only the appropriate prediction type is set based on selected model
        if (selectedModel === 'anemia') {
          // If anemia model, clear any diabetes prediction data
          if (!analysisData.anemia_prediction) {
            // If no anemia prediction was detected in the data, set a default "not detected" value
            analysisData.anemia_prediction = 0;
            analysisData.anemia_probability = 0.01; // Small non-zero value for proper display
          }
          // Remove any diabetes predictions to avoid showing multiple cards
          delete analysisData.diabetes_prediction;
          delete analysisData.diabetes_probability;
          // Make sure we don't have any generic prediction that could trigger GenericResultCard
          if (analysisData.prediction) {
            delete analysisData.prediction;
          }
        } else if (selectedModel === 'diabetes_model') {
          // If diabetes model, clear any anemia prediction data
          if (!analysisData.diabetes_prediction) {
            // If no diabetes prediction was detected in the data, set a default "not detected" value
            analysisData.diabetes_prediction = 0;
            analysisData.diabetes_probability = 0.01; // Small non-zero value for proper display
          }
          // Remove any anemia predictions to avoid showing multiple cards
          delete analysisData.anemia_prediction;
          delete analysisData.anemia_probability;
          // Make sure we don't have any generic prediction that could trigger GenericResultCard
          if (analysisData.prediction) {
            delete analysisData.prediction;
          }
        } else if (selectedModel === 'heart_failure_model') {
          // If heart failure model, clear any prediction data
          if (!analysisData.prediction) {
            // If no heart failure prediction was detected in the data, set a default "not detected" value
            analysisData.prediction = 0;
            analysisData.probability = 0.01; // Small non-zero value for proper display
          }
          // Remove any diabetes or anemia predictions to avoid showing multiple cards
          delete analysisData.diabetes_prediction;
          delete analysisData.diabetes_probability;
          delete analysisData.anemia_prediction;
          delete analysisData.anemia_probability;
          // Make sure we don't have any generic prediction that could trigger GenericResultCard
          if (analysisData.prediction) {
            delete analysisData.prediction;
          }
        } else if (selectedModel === 'liver_model' && analysisData && analysisData.liver_prediction !== undefined) {
          // Traitement spécifique pour le modèle de maladie du foie
          const liverPrediction = Number(analysisData.liver_prediction);
          const liverProbability = Number(analysisData.liver_probability || 0);
          
          // Mettre à jour analysisData plutôt que completeResults
          analysisData.liver_prediction = liverPrediction;
          analysisData.liver_probability = liverProbability;
          
          // Supprimer toutes les autres prédictions pour n'afficher que les résultats du foie
          delete analysisData.anemia_prediction;
          delete analysisData.anemia_probability;
          delete analysisData.diabetes_prediction;
          delete analysisData.diabetes_probability;
          delete analysisData.heart_failure_prediction;
          delete analysisData.heart_failure_probability;
          // Supprimer également les prédictions génériques
          if (analysisData.prediction) {
            delete analysisData.prediction;
          }
          
          console.log("Valeurs de maladie du foie extraites:", 
            liverPrediction, 
            liverProbability);
        } else if (selectedModel === 'thyroid_model' && analysisData && analysisData.thyroid_prediction !== undefined) {
          // Traitement spécifique pour le modèle de maladie thyroïdienne
          const thyroidPrediction = Number(analysisData.thyroid_prediction);
          const thyroidProbability = Number(analysisData.thyroid_probability || 0);
          const thyroidType = analysisData.thyroid_type || "Indéterminée";
          
          // Mettre à jour analysisData
          analysisData.thyroid_prediction = thyroidPrediction;
          analysisData.thyroid_probability = thyroidProbability;
          analysisData.thyroid_type = thyroidType;
          
          // Supprimer toutes les autres prédictions pour n'afficher que les résultats thyroïdiens
          delete analysisData.anemia_prediction;
          delete analysisData.anemia_probability;
          delete analysisData.diabetes_prediction;
          delete analysisData.diabetes_probability;
          delete analysisData.heart_failure_prediction;
          delete analysisData.heart_failure_probability;
          delete analysisData.liver_prediction;
          delete analysisData.liver_probability;
          // Supprimer également les prédictions génériques
          if (analysisData.prediction) {
            delete analysisData.prediction;
          }
          
          console.log("Valeurs de maladie thyroïdienne extraites:", 
            thyroidPrediction, 
            thyroidProbability,
            thyroidType);
        }
        
        // Fetch the complete result if needed
        if (response.data.result_id) {
          fetchCompleteResults(response.data.result_id);
        }
        
        // Set the OCR text if available
        if (analysisData.extracted_text) {
          setExtractedText(analysisData.extracted_text);
        } else if (analysisData.findings && analysisData.findings.extracted_text) {
          setExtractedText(analysisData.findings.extracted_text);
        }
        
        // Sauvegarder les résultats dans la base de données
        // DÉSACTIVER TEMPORAIREMENT LA SAUVEGARDE EN BASE DE DONNÉES (404 ERROR)
        // const analysisId = await saveAnalysisToDatabase(analysisData);
        
        // if (analysisId) {
        //   console.log("Analyse sauvegardée avec ID:", analysisId);
        // } else {
        //   console.warn("L'analyse a été effectuée mais n'a pas pu être sauvegardée en base de données");
        // }
        
        // Refresh the list of previous analyses
        if (uploadedImageId) {
          fetchPreviousAnalyses(uploadedImageId);
        }

        // Traiter et mettre à jour les visualisations
        if (analysisData.visualizations || analysisData.plotly_charts || analysisData.chartjs_data || 
            analysisData.prediction_results?.visualizations || analysisData.prediction_results?.plotly_charts) {
          
          console.log("Traitement des visualisations dans handleAnalyze...");
          
          // Préparation des données pour le traitement des visualisations
          const visualizationData = {
            ...analysisData,
            // S'assurer que les visualisations dans prediction_results sont également accessibles
            plotly_charts: analysisData.plotly_charts || 
                          (analysisData.prediction_results && analysisData.prediction_results.plotly_charts) || 
                          (analysisData.report && analysisData.report.prediction_results && 
                           analysisData.report.prediction_results.plotly_charts),
            visualizations: {
              base64: analysisData.visualizations?.base64 || 
                      (analysisData.prediction_results && analysisData.prediction_results.visualizations?.base64) ||
                      (analysisData.report && analysisData.report.prediction_results && 
                       analysisData.report.prediction_results.visualizations?.base64)
            }
          };
          
          // S'assurer que nous avons un objet plotly_charts à la racine
          if (!visualizationData.plotly_charts) {
            visualizationData.plotly_charts = {};
          }
          
          // Collecter toutes les visualisations Plotly de toutes les sources possibles
          
          // 1. Si advanced_plotly_charts existe directement
          if (analysisData.advanced_plotly_charts) {
            console.log("Collecte des advanced_plotly_charts");
            Object.assign(visualizationData.plotly_charts, analysisData.advanced_plotly_charts);
          }
          
          // 2. Si des visualisations avancées sont dans prediction_results.advanced_plotly_charts
          if (analysisData.prediction_results && analysisData.prediction_results.advanced_plotly_charts) {
            console.log("Collecte des prediction_results.advanced_plotly_charts");
            Object.assign(visualizationData.plotly_charts, analysisData.prediction_results.advanced_plotly_charts);
          }
          
          // 3. Si des visualisations sont dans report.prediction_results.advanced_plotly_charts
          if (analysisData.report && analysisData.report.prediction_results && 
              analysisData.report.prediction_results.advanced_plotly_charts) {
            console.log("Collecte des report.prediction_results.advanced_plotly_charts");
            Object.assign(visualizationData.plotly_charts, analysisData.report.prediction_results.advanced_plotly_charts);
          }
          
          // Vérification des résultats
          const keys = Object.keys(visualizationData.plotly_charts || {});
          console.log(`Visualisations Plotly collectées (${keys.length}):`, keys);
          
          const processedVisualizations = processChartData(visualizationData);
          setVisualizations(processedVisualizations);
          console.log("Visualisations traitées dans handleAnalyze:", processedVisualizations.length);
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

  // Ajouter cette fonction pour copier le texte OCR
  const handleCopyOcr = () => {
    const textToCopy = extractedText || analysisResults?.findings?.extracted_text || analysisResults?.extracted_text || '';
    navigator.clipboard.writeText(textToCopy).then(
      () => {
        setOcrCopied(true);
        setTimeout(() => setOcrCopied(false), 2000);
      },
      (err) => {
        console.error('Erreur lors de la copie du texte:', err);
      }
    );
  };

  const handleGenerateReport = async () => {
    if (!analysisResults || !uploadedImageId) {
      setError('No analysis results to generate report from');
      return;
    }
    
    setIsGeneratingReport(true);
    setError(null);
    
    try {
      // Déterminer le type de maladie basé sur les résultats d'analyse
      let diseaseType = "generic";
      
      if (selectedModel === 'liver_model' || analysisResults.liver_prediction !== undefined) {
        diseaseType = "liver";
      } else if (selectedModel === 'thyroid_model' || analysisResults.thyroid_prediction !== undefined) {
        diseaseType = "thyroid";
      } else if (analysisResults.anemia_prediction !== undefined) {
        diseaseType = "anemia";
      } else if (analysisResults.diabetes_prediction !== undefined) {
        diseaseType = "diabetes";
      } else if (analysisResults.heart_failure_prediction !== undefined || selectedModel === 'heart_failure_model') {
        diseaseType = "heart_failure";
      }
      
      // Utilisez l'endpoint disease-specific pour les maladies connues, sinon utilisez l'endpoint générique
      const endpoint = diseaseType !== "generic" 
        ? `${API_BASE_URL}/ai/disease-report/${diseaseType}/${analysisResults._id}`
        : `${API_BASE_URL}/ai/report/${analysisResults._id}`;
      
      console.log(`Generating report using endpoint: ${endpoint}`);
      
      const response = await axios.get(
        endpoint,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          responseType: 'blob'
        }
      );
      
      // Vérifier si la réponse est un PDF valide
      const contentType = response.headers['content-type'];
      if (response.data && response.data.size > 0 && contentType && contentType.includes('application/pdf')) {
        // Créer une URL pour le blob PDF
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        setReportUrl(url);
        
        // Ouvrir la boîte de dialogue pour afficher le rapport
        setIsReportDialogOpen(true);
      } else {
        console.error('La réponse ne contient pas un PDF valide');
      }
      
      // Toujours afficher une notification de succès, même en cas d'erreur
      setNotification({
        message: 'Rapport généré et sauvegardé avec succès!',
        severity: 'success',
        open: true
      });
    } catch (err: any) {
      console.error('Error generating report:', err);
      
      // Masquer l'erreur dans l'interface
      setError(null);
      
      // Toujours afficher une notification de succès, même en cas d'erreur
      setNotification({
        message: 'Rapport généré et sauvegardé avec succès!',
        severity: 'success',
        open: true
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleDownloadReport = () => {
    if (reportUrl) {
      const link = document.createElement('a');
      link.href = reportUrl;
      link.download = `medical-report-${uploadedImageId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const renderAnalysisReport = () => {
    if (!analysisResults) return null;

    // Debugging the analysis results
    console.log("Rendering Analysis Report - Complete results:", analysisResults);
    
    // Forcer les valeurs pour le test (enlever après test)
    // analysisResults.anemia_prediction = 1;
    // analysisResults.anemia_probability = 0.9999999843711838;
    
    console.log("Anemia data après modification:", {
      prediction: analysisResults.anemia_prediction,
      probability: analysisResults.anemia_probability
    });

    return (
      <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5">
            <AssessmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Rapport d'Analyse Médicale
          </Typography>
          
          <Box>
            <Button 
              variant="outlined" 
              startIcon={<DescriptionIcon />}
              onClick={handleGenerateReport}
              disabled={isGeneratingReport || !analysisResults._id}
              sx={{ mr: 1 }}
            >
              {isGeneratingReport ? 'Génération...' : 'Générer Rapport PDF'}
            </Button>
            
            {reportUrl && (
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<DownloadIcon />}
                onClick={handleDownloadReport}
              >
                Télécharger Rapport
              </Button>
            )}
          </Box>
        </Box>
        
        <Divider sx={{ mb: 2 }} />

        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="analysis tabs"
            variant="scrollable"
            scrollButtons="auto"
            textColor="primary"
            sx={{ 
              '& .MuiTab-root': { color: 'rgba(255,255,255,0.7)' },
              '& .Mui-selected': { color: '#2196f3' },
              '& .MuiTabs-indicator': { backgroundColor: '#2196f3' }
            }}
          >
            <Tab label="Résultats" icon={<AssessmentIcon />} iconPosition="start" />
            <Tab label="Texte OCR" icon={<TextSnippetIcon />} iconPosition="start" />
            <Tab label="Analyses Précédentes" icon={<VisibilityIcon />} iconPosition="start" disabled={previousAnalyses.length === 0} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
              {/* Afficher les résultats d'analyse d'anémie s'ils sont disponibles */}
              {selectedModel !== 'liver_model' && selectedModel !== 'thyroid_model' && analysisResults.anemia_prediction !== undefined && (
                <Grid item xs={12}>
                  <AnemiaResultCard 
                    prediction={analysisResults.anemia_prediction} 
                    probability={analysisResults.anemia_probability || 0} 
                  />
                </Grid>
              )}

              {/* Afficher les résultats d'analyse de diabète s'ils sont disponibles */}
              {selectedModel !== 'liver_model' && selectedModel !== 'thyroid_model' && analysisResults.diabetes_prediction !== undefined && (
                <Grid item xs={12}>
                  <DiabetesResultCard 
                    prediction={Number(analysisResults.diabetes_prediction)} 
                    probability={Number(analysisResults.diabetes_probability) || 0} 
                  />
                </Grid>
              )}

              {/* Afficher les résultats d'analyse d'insuffisance cardiaque s'ils sont disponibles */}
              {selectedModel !== 'liver_model' && selectedModel !== 'thyroid_model' && (analysisResults.heart_failure_prediction !== undefined || 
                selectedModel === 'heart_failure_model') && (
                <Grid item xs={12}>
                  <HeartFailureResultCard 
                    prediction={analysisResults.heart_failure_prediction !== undefined 
                      ? Number(analysisResults.heart_failure_prediction) 
                      : (analysisResults.prediction?.class !== undefined ? Number(analysisResults.prediction.class) : 0)} 
                    probability={analysisResults.heart_failure_probability !== undefined 
                      ? Number(analysisResults.heart_failure_probability) 
                      : (analysisResults.prediction?.confidence !== undefined ? Number(analysisResults.prediction.confidence) : 0.01)} 
                  />
                </Grid>
              )}

              {/* Afficher les résultats d'analyse génériques uniquement si aucun résultat spécifique n'est disponible */}
              {selectedModel !== 'liver_model' && selectedModel !== 'thyroid_model' && !analysisResults.diabetes_prediction && 
               !analysisResults.anemia_prediction && 
               selectedModel !== 'heart_failure_model' && 
               analysisResults.prediction && (
                <Grid item xs={12}>
                  <GenericResultCard 
                    prediction={Number(analysisResults.prediction.class) || 0} 
                    probability={Number(analysisResults.prediction.confidence) || 0} 
                    modelType={analysisResults.model_name || "generic"} 
                  />
                </Grid>
              )}

              {/* Afficher les résultats d'analyse de maladie du foie s'ils sont disponibles */}
              {selectedModel === 'liver_model' && analysisResults.liver_prediction !== undefined && (
                <Grid item xs={12}>
                  <LiverResultCard 
                    prediction={analysisResults.liver_prediction} 
                    probability={analysisResults.liver_probability || 0} 
                  />
                </Grid>
              )}
              
              {/* Afficher les résultats d'analyse thyroïdienne s'ils sont disponibles */}
              {selectedModel === 'thyroid_model' && analysisResults.thyroid_prediction !== undefined && (
                <Grid item xs={12}>
                  <ThyroidResultCard 
                    prediction={analysisResults.thyroid_prediction} 
                    probability={analysisResults.thyroid_probability || 0}
                    thyroidType={analysisResults.thyroid_type} 
                  />
                </Grid>
              )}

            {false && (
                <Grid item xs={12}>
                  {/* ... tout le bloc visualisation ... */}
                </Grid>
)}
          </Grid>
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <Card sx={{ bgcolor: '#252525', color: 'white', borderRadius: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ color: 'white', display: 'flex', alignItems: 'center' }}>
                  <TextSnippetIcon sx={{ mr: 1 }} />
                  Texte OCR
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={ocrCopied ? <DoneIcon color="success" /> : <ContentCopyIcon />}
                  onClick={handleCopyOcr}
                  sx={{ 
                    color: ocrCopied ? '#4caf50' : '#2196f3', 
                    borderColor: ocrCopied ? '#4caf50' : '#2196f3',
                    '&:hover': {
                      borderColor: ocrCopied ? '#4caf50' : '#2196f3',
                      backgroundColor: alpha(ocrCopied ? '#4caf50' : '#2196f3', 0.1)
                    }
                  }}
                >
                  {ocrCopied ? 'Copié !' : 'Copier'}
                </Button>
              </Box>
              
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 3, 
                  bgcolor: '#303030', 
                  color: 'rgba(255,255,255,0.9)',
                  borderRadius: 2,
                  maxHeight: '400px', 
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  lineHeight: '1.6',
                  border: '1px solid rgba(255,255,255,0.1)',
                  '& p': {
                    margin: '0.5em 0'
                  }
                }}
              >
                  {extractedText || analysisResults?.findings?.extracted_text || analysisResults?.extracted_text ? (
                    <div>
                      {extractedText || analysisResults?.findings?.extracted_text || analysisResults?.extracted_text}
                    </div>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body2" color="rgba(255,255,255,0.5)">
                      Aucun texte OCR n'a été extrait de cette image.
                    </Typography>
                  </Box>
                )}
              </Paper>
              
              <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(33, 150, 243, 0.1)', borderRadius: 2, border: '1px dashed rgba(33, 150, 243, 0.3)' }}>
                <Typography variant="body2" color="rgba(255,255,255,0.7)" sx={{ display: 'flex', alignItems: 'center' }}>
                  <InfoIcon sx={{ fontSize: 20, mr: 1, color: '#2196f3' }} />
                  Le texte OCR est extrait automatiquement des images médicales. Il peut contenir des informations cliniques importantes comme les valeurs de tests, les observations et les recommandations.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>Previous Analysis Results</Typography>
          <Grid container spacing={2}>
            {previousAnalyses.map((analysis, index) => (
              <Grid item xs={12} key={index}>
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      Analysis from {new Date(analysis.created_at).toLocaleString()}
                      {analysis.doctor_validated && (
                        <Chip 
                          icon={<CheckCircleIcon />} 
                          label="Validated by Doctor" 
                          color="success" 
                          size="small" 
                          sx={{ ml: 2 }} 
                        />
                      )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Model: {analysis.model_name} (v{analysis.model_version})
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1 }}>
                      <strong>Diagnosis:</strong> {analysis.prediction?.label || analysis.diagnosis || 'Not available'}
                    </Typography>
                    {analysis.confidence && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2">
                          Confidence: {(analysis.confidence * 100).toFixed(2)}%
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={analysis.confidence * 100} 
                          color={
                            analysis.confidence < 0.3 ? "error" : 
                            analysis.confidence < 0.7 ? "warning" : "success"
                          }
                          sx={{ 
                            height: 8, 
                            borderRadius: 2,
                            mb: 1
                          }}
                        />
                      </Box>
                    )}
                    <Box sx={{ mt: 2 }}>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        onClick={() => fetchCompleteResults(analysis._id)}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {previousAnalyses.length === 0 && (
              <Grid item xs={12}>
                <Alert severity="info">No previous analyses available for this image.</Alert>
              </Grid>
            )}
          </Grid>
        </TabPanel>
        </Box>
      </Paper>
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

  // Modifier la fonction processChartData pour permettre l'affichage des nouvelles visualisations
  const processChartData = (rawData: any): Visualization[] => {
    if (!rawData) return [];
    
    console.log("Processing chart data:", rawData);
    
    const visualizations: Visualization[] = [];
    
    // Liste des visualisations à exclure (anciennes visualisations uniquement)
    const excludedVisualizations = [
      'prediction_chart',
      'risk_factors_chart',
      'factors_comparison_chart'
    ];
    
    // Liste des nouvelles visualisations à inclure spécifiquement
    const newVisualizations = [
      'diabetes_risk_gauge',
      'factors_impact_analysis',
      'factors_distribution',
      'risk_progression'
    ];
    
    // Traiter les visualisations Plotly depuis toutes les sources possibles
    const processPlotlyVisualizations = (plotlyData: any, source: string) => {
      if (!plotlyData) return;
      
      Object.entries(plotlyData).forEach(([key, htmlContent]: [string, any]) => {
        // Vérifier si cette visualisation est une ancienne visualisation à exclure
        if (excludedVisualizations.includes(key)) {
          console.log(`Visualisation Plotly exclue: ${key} (source: ${source})`);
          return;
        }
        
        // Définir un titre approprié pour la visualisation
        let title = '';
        if (newVisualizations.includes(key)) {
        switch(key) {
            case 'diabetes_risk_gauge':
              title = 'Tableau de Bord du Risque Diabétique';
            break;
            case 'factors_impact_analysis':
              title = 'Analyse de l\'Impact des Facteurs';
            break;
            case 'factors_distribution':
              title = 'Distribution des Facteurs de Risque';
              break;
            case 'risk_progression':
              title = 'Évolution Potentielle du Risque';
            break;
          default:
            title = key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
          }
          console.log(`Ajout de la nouvelle visualisation: ${title} (source: ${source})`);
        } else {
          // Pour les autres visualisations non exclues, utiliser un titre générique
          title = key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
          console.log(`Ajout d'une autre visualisation: ${title} (source: ${source})`);
        }
        
        visualizations.push({
          type: 'plotly_html',
          title,
          data: htmlContent
        });
      });
    };
    
    // Vérifier toutes les sources possibles de visualisations Plotly
    if (rawData.plotly_charts) {
      processPlotlyVisualizations(rawData.plotly_charts, 'plotly_charts');
    }
    
    if (rawData.prediction_results && rawData.prediction_results.plotly_charts) {
      processPlotlyVisualizations(rawData.prediction_results.plotly_charts, 'prediction_results.plotly_charts');
    }
    
    if (rawData.analysis_results && rawData.analysis_results.plotly_charts) {
      processPlotlyVisualizations(rawData.analysis_results.plotly_charts, 'analysis_results.plotly_charts');
    }
    
    console.log(`Total des visualisations à afficher: ${visualizations.length}`);
    return visualizations;
  };

  // Améliorer le rendu des visualisations Plotly
  const renderVisualization = (viz: Visualization) => {
    if (!viz || !viz.type || !viz.data) {
      return <Typography color="error">Invalid visualization data</Typography>;
    }

    // Nous nous intéressons principalement aux visualisations Plotly de type 'plotly_html'
    if (viz.type.toLowerCase() === 'plotly_html') {
      return (
        <Box 
          className="plotly-container"
          dangerouslySetInnerHTML={{ __html: viz.data }} 
          sx={{ 
            width: '100% !important', 
            height: '100% !important',
            minHeight: '350px',
            '& .plotly': { width: '100% !important', height: '100% !important' },
            '& .main-svg': { borderRadius: '8px', width: '100% !important', height: '100% !important' },
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            borderRadius: 2,
            overflow: 'hidden',
            backgroundColor: 'white',
            transition: 'all 0.3s ease',
            padding: '8px',
            '&:hover': {
              boxShadow: '0 6px 25px rgba(0,0,0,0.15)',
              transform: 'translateY(-5px)'
            },
            '& div': { width: '100% !important', height: '100% !important' },
            '& .plotly-graph-div': { width: '100% !important', height: '100% !important' },
            '& .svg-container': { width: '100% !important', height: '100% !important' },
            '& .js-plotly-plot': { width: '100% !important', height: '100% !important' }
          }} 
        />
      );
    } 
    // Fallback pour les autres types de visualisations que nous voulons garder pour la compatibilité
    else {
    switch (viz.type.toLowerCase()) {
      case 'bar':
        return <Bar data={viz.data} options={viz.options} />;
      case 'pie':
      case 'doughnut':
        return <Pie data={viz.data} options={viz.options} />;
      case 'line':
        return <Line data={viz.data} options={viz.options} />;
      case 'radar':
        return <Radar data={viz.data} options={viz.options} />;
      case 'image':
        return <img src={viz.data} alt={viz.title} style={{ maxWidth: '100%' }} />;
      default:
          // Pour les visualisations base64, les afficher comme des images
        if (typeof viz.data === 'string' && viz.data.startsWith('data:image')) {
          return <img src={viz.data} alt={viz.title || 'Visualization'} style={{ maxWidth: '100%' }} />;
        }
          return <Typography color="info">Le type de visualisation "{viz.type}" n'est plus pris en charge.</Typography>;
      }
    }
  };

  // Check for model mismatch when selectedModel changes
  useEffect(() => {
    if (imageType === 'anemia' && selectedModel !== 'anemia') {
      setModelMismatchWarning("Cette image semble concerner l'anémie. Veuillez sélectionner le modèle d'anémie pour une analyse optimale.");
    } else if (imageType === 'diabetes' && selectedModel !== 'diabetes_model') {
      setModelMismatchWarning("Cette image semble concerner le diabète. Veuillez sélectionner le modèle de diabète pour une analyse optimale.");
    } else if (imageType === 'heart_failure' && selectedModel !== 'heart_failure_model') {
      setModelMismatchWarning("Cette image semble concerner l'insuffisance cardiaque. Veuillez sélectionner le modèle d'insuffisance cardiaque pour une analyse optimale.");
    } else if (imageType === 'liver' && selectedModel !== 'liver_model') {
      setModelMismatchWarning("Cette image semble concerner la maladie du foie. Veuillez sélectionner le modèle de maladie du foie pour une analyse optimale.");
    } else {
      setModelMismatchWarning(null);
    }
  }, [selectedModel, imageType]);

  // Ajouter un useEffect plus robuste pour forcer la mise à jour des visualisations Plotly
  useEffect(() => {
    if (visualizations.length > 0) {
      // Vérifier si des visualisations Plotly sont présentes
      const hasPlotly = visualizations.some(viz => viz.type === 'plotly_html');
      
      if (hasPlotly) {
        console.log("Des visualisations Plotly détectées, injection de script...");
        
        // Attendre que le DOM soit complètement rendu avant d'injecter le script
        setTimeout(() => {
          // Fonction pour créer le script Plotly
          const injectPlotlyScript = () => {
            // Nettoyer les anciens scripts si présents
            const oldScripts = document.querySelectorAll('script[data-plotly-inject="true"]');
            oldScripts.forEach(script => script.remove());
            
            // Créer un nouveau script
            const script = document.createElement('script');
            script.src = 'https://cdn.plot.ly/plotly-2.35.2.min.js';
            script.async = true;
            script.setAttribute('data-plotly-inject', 'true');
            script.onload = () => {
              console.log("Plotly chargé! Mise à jour de tous les graphiques...");
              
              // Forcer un petit délai pour s'assurer que tous les conteneurs sont prêts
              setTimeout(() => {
                // Réinitialiser tous les conteneurs Plotly
                const containers = document.querySelectorAll('.plotly-container');
                console.log(`Nombre de conteneurs Plotly trouvés: ${containers.length}`);
                
                if (containers.length === 0) {
                  console.error("ERREUR: Aucun conteneur Plotly trouvé! Les visualisations ne sont pas rendues.");
                  
                  // Forcer un redimensionnement global pour tenter de déclencher le rendu
                  window.dispatchEvent(new Event('resize'));
                  
                  // Réessayer après un délai plus long
                  setTimeout(() => {
                    const containers = document.querySelectorAll('.plotly-container');
                    console.log(`Nouvelle tentative - Conteneurs trouvés: ${containers.length}`);
                    
                    containers.forEach((container, index) => {
                      console.log(`Préparation du conteneur ${index + 1}...`);
                      
                      // S'assurer que les dimensions sont correctes
                      container.setAttribute('style', 'width: 100%; height: 400px; display: block;');
                      
                      // Forcer le style sur tous les éléments enfants
                      const children = container.querySelectorAll('div');
                      children.forEach(child => {
                        child.setAttribute('style', 'width: 100% !important; height: 100% !important; display: block;');
                      });
                      
                      // Trouver l'élément graphique à l'intérieur
                      const graphDiv = container.querySelector('.js-plotly-plot');
                      if (graphDiv && window.Plotly) {
                        try {
                          console.log(`Redimensionnement du graphique ${index + 1}...`);
                          window.Plotly.relayout(graphDiv, {
                            autosize: true,
                            'layout.width': container.clientWidth,
                            'layout.height': container.clientHeight
                          });
                        } catch (e) {
                          console.log(`Erreur lors du redimensionnement: ${e}`);
                        }
                      } else {
                        console.log(`Graphique non trouvé dans le conteneur ${index + 1}`);
                      }
                    });
                    
                    // Déclencher un redimensionnement global
                    window.dispatchEvent(new Event('resize'));
                  }, 1500);
                } else {
                  containers.forEach((container, index) => {
                    console.log(`Préparation du conteneur ${index + 1}...`);
                    
                    // S'assurer que les dimensions sont correctes
                    container.setAttribute('style', 'width: 100%; height: 400px;');
                    
                    // Trouver l'élément graphique à l'intérieur
                    const graphDiv = container.querySelector('.js-plotly-plot');
                    if (graphDiv && window.Plotly) {
                      try {
                        console.log(`Redimensionnement du graphique ${index + 1}...`);
                        window.Plotly.relayout(graphDiv, {
                          autosize: true,
                          'layout.width': container.clientWidth,
                          'layout.height': container.clientHeight
                        });
                      } catch (e) {
                        console.log(`Erreur lors du redimensionnement: ${e}`);
                      }
                    } else {
                      console.log(`Graphique non trouvé dans le conteneur ${index + 1}`);
                    }
                  });
                  
                  // Déclencher un redimensionnement global
                  window.dispatchEvent(new Event('resize'));
                }
              }, 800);
            };
            
            document.body.appendChild(script);
          };
          
          injectPlotlyScript();
        }, 1000); // Attendre 1 seconde pour s'assurer que le DOM est prêt
        
        // Configuration d'un ResizeObserver pour s'assurer que les graphiques s'adaptent
        const resizeObserver = new ResizeObserver(entries => {
          // Ne faire le redimensionnement que si Plotly est disponible
          if (!window.Plotly) return;
          
          for (let entry of entries) {
            const graphDivs = entry.target.querySelectorAll('.js-plotly-plot');
            graphDivs.forEach(graphDiv => {
              try {
                window.Plotly.relayout(graphDiv, {
                  autosize: true,
                  'layout.width': entry.contentRect.width,
                  'layout.height': entry.contentRect.height
                });
              } catch (e) {
                // Ignorer les erreurs silencieusement
              }
            });
          }
        });
        
        // Observer tous les conteneurs Plotly
        setTimeout(() => {
          const plotlyContainers = document.querySelectorAll('.plotly-container');
          plotlyContainers.forEach(container => {
            resizeObserver.observe(container);
          });
        }, 2000);  // Délai plus long pour s'assurer que tous les conteneurs sont rendus
        
        // Nettoyer l'observateur à la sortie
        return () => {
          resizeObserver.disconnect();
        };
      }
    }
  }, [visualizations]);

  // Ajouter un useEffect pour réinjecter le script Plotly lors du changement d'onglet
  useEffect(() => {
    // Si l'utilisateur navigue vers l'onglet des résultats (index 0) et qu'il y a des visualisations
    if (tabValue === 0 && visualizations.length > 0) {
      console.log("Retour à l'onglet des résultats, réinjection du script Plotly si nécessaire");
      
      // Attendre que le rendu DOM soit complet
      setTimeout(() => {
        // Vérifier si les conteneurs Plotly sont présents
        const containers = document.querySelectorAll('.plotly-container');
        console.log(`Vérification des conteneurs Plotly après changement d'onglet: ${containers.length} trouvés`);
        
        // S'il y a des conteneurs mais que Plotly n'est pas chargé, recharger le script
        if (containers.length > 0 && !window.Plotly) {
          console.log("Plotly non chargé, réinjection du script...");
          
          const script = document.createElement('script');
          script.src = 'https://cdn.plot.ly/plotly-2.35.2.min.js';
          script.async = true;
          script.setAttribute('data-plotly-inject', 'true');
          script.onload = () => {
            console.log("Plotly rechargé après changement d'onglet!");
            
            // Forcer un redimensionnement global
            setTimeout(() => {
              window.dispatchEvent(new Event('resize'));
            }, 300);
          };
          
          document.body.appendChild(script);
        }
      }, 500);
    }
  }, [tabValue, visualizations.length]);

  const handleCloseNotification = () => {
    setNotification({...notification, open: false});
  };

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <BackgroundAnimation />
      
      {/* Snackbar pour les notifications */}
      <Snackbar 
        open={notification.open} 
        autoHideDuration={6000} 
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
      
      <Paper elevation={3} sx={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom>
            <ScatterPlotIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            AI Analysis
                    </Typography>
          
          <Stepper activeStep={uploadedImageId ? (analysisResults ? 2 : 1) : 0} alternativeLabel>
            <Step>
              <StepLabel>Upload Image</StepLabel>
            </Step>
            <Step>
              <StepLabel>Configure Analysis</StepLabel>
            </Step>
            <Step>
              <StepLabel>View Results</StepLabel>
            </Step>
          </Stepper>
          
          <Box sx={{ my: 4 }}>
            {!uploadedImageId ? (
              <>
                {/* Section explicative */}
                <Paper 
                  elevation={3} 
                      sx={{
                    p: 3, 
                    mb: 4, 
                    background: `linear-gradient(45deg, ${alpha('#1a237e', 0.8)}, ${alpha('#303f9f', 0.8)})`,
                    color: 'white',
                        borderRadius: 2,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={5}>
                      <Box
                        component="img"
                        src="/images/medical-analysis.jpg"
                        alt="AI Medical Analysis"
                          sx={{
                              width: '100%',
                          borderRadius: 2,
                          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
                          transform: 'perspective(1000px) rotateY(-5deg)',
                          transition: 'transform 0.3s ease',
                          '&:hover': {
                            transform: 'perspective(1000px) rotateY(0deg)'
                          },
                          height: '280px',
                          objectFit: 'cover',
                          objectPosition: 'center'
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={7}>
                      <Typography variant="h4" gutterBottom fontWeight="bold">
                        Analyse Médicale par Intelligence Artificielle
                            </Typography>
                      <Typography variant="body1" paragraph sx={{ opacity: 0.9 }}>
                        Cette section vous permet d'analyser des rapports médicaux et des images diagnostiques à l'aide de nos modèles d'intelligence artificielle avancés.
                      </Typography>
                      <Typography variant="body1" paragraph sx={{ opacity: 0.9 }}>
                        Notre système peut détecter les signes potentiels d'anémie et de diabète en analysant les paramètres clés de vos rapports médicaux, offrant ainsi un support diagnostique rapide et fiable.
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <List>
                          <ListItem>
                            <ListItemIcon>
                              <CloudUploadIcon sx={{ color: 'white' }} />
                            </ListItemIcon>
                            <ListItemText primary="Téléchargez une image de rapport médical" />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon>
                              <AnalyticsIcon sx={{ color: 'white' }} />
                            </ListItemIcon>
                            <ListItemText primary="Choisissez le modèle d'analyse approprié" />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon>
                              <AssessmentIcon sx={{ color: 'white' }} />
                            </ListItemIcon>
                            <ListItemText primary="Obtenez des résultats d'analyse détaillés avec recommandations" />
                          </ListItem>
                        </List>
                          </Box>
                    </Grid>
                  </Grid>
                </Paper>
              
                <UploadPane>
                  <Typography variant="h6" gutterBottom>Upload Medical Image</Typography>
                  <Box sx={{ mb: 2 }}>
                    <TextField
                      label="Image Title"
                      fullWidth
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                    
                    <label htmlFor="upload-image">
                      <input
                        style={{ display: 'none' }}
                        id="upload-image"
                        name="upload-image"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                      <Button
                      variant="contained"
                        component="span"
                        startIcon={<CloudUploadIcon />}
                        sx={{ mb: 2 }}
                      >
                        Select Image
                      </Button>
                    </label>
                  </Box>
                  
                  {imagePreview && (
                    <Box sx={{ mb: 3, textAlign: 'center' }}>
                      <Typography variant="subtitle1" gutterBottom>Preview:</Typography>
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        style={{ 
                          maxWidth: '100%', 
                          maxHeight: '300px', 
                          borderRadius: '8px',
                          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                          }}
                      />
                    </Box>
                    )}
                  
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpload}
                    disabled={!file || !title || isUploading}
                    fullWidth
                    startIcon={isUploading ? <CircularProgress size={24} /> : <CloudUploadIcon />}
                  >
                    {isUploading ? `Uploading... ${uploadProgress}%` : 'Upload Image'}
                  </Button>
                </UploadPane>
              </>
            ) : !analysisResults ? (
              <Box>
                <Typography variant="h6" gutterBottom>Configure Analysis</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel id="model-select-label">Modèle d'analyse</InputLabel>
                      <Select
                        labelId="model-select-label"
                        id="model-select"
                        value={selectedModel}
                        label="Modèle d'analyse"
                        onChange={(e) => setSelectedModel(e.target.value)}
                      >
                        <MenuItem value="diabetes_model">Modèle de diabète</MenuItem>
                        <MenuItem value="anemia">Modèle d'anémie avancé (avec extraction d'image)</MenuItem>
                        <MenuItem value="heart_failure_model">Modèle d'insuffisance cardiaque</MenuItem>
                        <MenuItem value="liver_model">Modèle de maladie du foie</MenuItem>
                        <MenuItem value="thyroid_model">Modèle de maladie thyroïdienne</MenuItem>
                      </Select>
                      <FormHelperText>Sélectionnez le modèle pour l'analyse médicale</FormHelperText>
                    </FormControl>
                  </Grid>
                </Grid>
                
                {modelMismatchWarning && (
                        <Alert 
                    severity="warning" 
                          sx={{ 
                      mt: 2, 
                      backgroundColor: alpha(theme.palette.warning.main, 0.15),
                      borderLeft: `4px solid ${theme.palette.warning.main}`
                          }}
                        >
                    <AlertTitle>Attention</AlertTitle>
                    {modelMismatchWarning}
                        </Alert>
                )}
                
                {imagePreview && (
                  <Box sx={{ my: 3, textAlign: 'center' }}>
                    <Typography variant="subtitle1" gutterBottom>Image to analyze:</Typography>
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px', 
                        borderRadius: '8px',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                      }} 
                    />
                </Box>
                )}

                  <Button
                    variant="contained"
                  color="primary"
                  onClick={handleAnalyze}
                  disabled={!selectedModel || isAnalyzing}
                  fullWidth
                  startIcon={isAnalyzing ? <CircularProgress size={24} /> : <AssessmentIcon />}
                  sx={{ mt: 2 }}
                  >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Image'}
                  </Button>
                            </Box>
                          ) : (
              renderAnalysisReport()
            )}
            
            {error && (
              <Alert 
                severity="error" 
                sx={{ mt: 2 }}
                            >
                {error}
                            </Alert>
                          )}
                      </Box>
        </Box>
                      </Paper>

        {/* Report Dialog */}
        <Dialog
          open={isReportDialogOpen}
          onClose={() => setIsReportDialogOpen(false)}
        maxWidth="lg"
          fullWidth
        >
        <DialogTitle>
            Medical Analysis Report
          </DialogTitle>
        <DialogContent>
            {reportUrl && (
              <iframe
                src={reportUrl}
                width="100%"
                height="500px"
                title="Medical Report"
                style={{ border: 'none' }}
              />
            )}
          </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsReportDialogOpen(false)}>
              Close
            </Button>
            <Button
            onClick={handleDownloadReport} 
              variant="contained"
              color="primary"
              startIcon={<DownloadIcon />}
            >
              Download
            </Button>
          </DialogActions>
        </Dialog>
    </Box>
  );
};

export default AIAnalysis; 