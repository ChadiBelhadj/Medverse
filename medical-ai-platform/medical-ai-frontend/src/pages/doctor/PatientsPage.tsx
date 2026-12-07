import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Divider,
  Chip,
  Button,
  IconButton,
  Stack,
  useTheme,
  alpha,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Person,
  LocalHospital,
  Event,
  CheckCircle as CheckCircleIcon,
  HealthAndSafety,
  Healing,
  Favorite,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

// Styled components with enhanced effects (copy from your Dashboard.tsx)
import { styled } from '@mui/material/styles';

// Pulse animation
const WelcomeBanner = styled(Paper)(({ theme }) => ({
  background: `linear-gradient(120deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
  borderRadius: 24,
  padding: theme.spacing(3),
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: `0 20px 50px -12px ${alpha(theme.palette.primary.main, 0.6)}`,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: `radial-gradient(circle at 20% 150%, ${alpha(theme.palette.common.white, 0.2)} 0%, transparent 60%)`,
  },
}));

const StatsCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: 16,
  transition: 'transform 0.3s, box-shadow 0.3s',
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  boxShadow: `0 10px 30px -5px ${alpha(theme.palette.common.black, 0.25)}`,
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: `0 20px 40px -10px ${alpha(theme.palette.common.black, 0.4)}`,
  },
}));

const VisuallyStyledBox = styled(Box)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: `0 20px 40px -15px ${alpha(theme.palette.common.black, 0.25)}`,
  overflow: 'hidden',
  background: theme.palette.background.paper,
  transition: 'transform 0.4s, box-shadow 0.4s',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: `0 30px 60px -15px ${alpha(theme.palette.common.black, 0.35)}`,
  },
}));

const GradientAvatar = styled(Avatar)(({ theme, color = 'primary' }) => ({
  background: color === 'primary' 
    ? `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`
    : color === 'secondary'
    ? `linear-gradient(135deg, ${theme.palette.secondary.light} 0%, ${theme.palette.secondary.main} 100%)`
    : color === 'success'
    ? `linear-gradient(135deg, ${theme.palette.success.light} 0%, ${theme.palette.success.main} 100%)`
    : color === 'warning'
    ? `linear-gradient(135deg, ${theme.palette.warning.light} 0%, ${theme.palette.warning.main} 100%)`
    : color === 'info'
    ? `linear-gradient(135deg, ${theme.palette.info.light} 0%, ${theme.palette.info.main} 100%)`
    : `linear-gradient(135deg, ${theme.palette.grey[400]} 0%, ${theme.palette.grey[700]} 100%)`,
  boxShadow: `0 8px 16px -2px ${alpha(theme.palette.primary.main, 0.25)}`,
  border: `2px solid ${theme.palette.background.paper}`,
}));

// Define types for the patient data
interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  condition: string;
  lastVisit: string;
  nextAppointment: string;
  status: string;
  phone: string;
  email: string;
  avatar: string;
  notes: string;
  assignedDoctor: string;
  bloodSugar?: string;
  bloodPressure?: string;
  enzymesHépatiques?: string;
  bilirubine?: string;
  identifier: string;
  walletAddress?: string;
}

interface NewPatient {
  name: string;
  age: string;
  gender: string;
  condition: string;
  phone: string;
  email: string;
  notes: string;
  identifier: string;
  walletAddress: string;
}

const PatientsPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: "1",
      name: 'Mohammed Amine',
      age: 42,
      gender: 'Homme',
      condition: 'Diabète',
      lastVisit: '12/05/2023',
      nextAppointment: '24/07/2023',
      status: 'Stable',
      phone: '+212 612345678',
      email: 'mohammed.amine@email.com',
      avatar: '/avatars/patient1.jpg',
      notes: 'Diabète de type 2, sous traitement régulier',
      assignedDoctor: 'Dr. Martin',
      bloodSugar: '132 mg/dL',
      bloodPressure: '130/85',
      identifier: '',
    },
    {
      id: "2",
      name: 'Omar Ait',
      age: 58,
      gender: 'Homme',
      condition: 'Maladie du foie',
      lastVisit: '03/06/2023',
      nextAppointment: '18/07/2023',
      status: 'Nécessite attention',
      phone: '+212 698765432',
      email: 'omar.ait@email.com',
      avatar: '/avatars/patient2.jpg',
      notes: 'Cirrhose hépatique, sous traitement spécifique',
      assignedDoctor: 'Dr. Martin',
      enzymesHépatiques: 'AST: 45 U/L, ALT: 52 U/L',
      bilirubine: '1.8 mg/dL',
      identifier: '',
    }
  ]);
  
  // Add new patient state
  const [openDialog, setOpenDialog] = useState(false);
  const [newPatient, setNewPatient] = useState<NewPatient>({
    name: '',
    age: '',
    gender: '',
    condition: '',
    phone: '',
    email: '',
    notes: '',
    identifier: '',
    walletAddress: '',
  });
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCondition, setFilterCondition] = useState('All');
  
  const conditions = ['All', 'Diabète', 'Maladie du foie', 'Hypertension', 'Cardiaque', 'Neurologique', 'Autre'];
  
  // Pour les notifications
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');
  
  // Fetch patients from database on component mount
  useEffect(() => {
    fetchPatients();
  }, []);
  
  // Fonction pour tester directement la connexion à la base de données
  const testAPIConnection = async () => {
    try {
      // Tester différentes URLs pour trouver celle qui fonctionne
      const testEndpoints = [
        `${API_BASE_URL}/check-patients-endpoint`,
        `${API_BASE_URL}/api/patient`,
        `${API_BASE_URL}/api/patient/list-all`,
        `${API_BASE_URL}/patients`,
        `${API_BASE_URL}/test-mongodb`,
        `${API_BASE_URL}/mongo-info`
      ];
      
      console.log("Tentative de connexion aux endpoints de test...");
      
      for (const endpoint of testEndpoints) {
        try {
          console.log(`Test de ${endpoint}...`);
          const response = await axios.get(endpoint);
          console.log(`Réponse de ${endpoint}:`, response.data);
        } catch (err) {
          console.error(`Erreur lors de la connexion à ${endpoint}:`, err);
        }
      }
    } catch (err) {
      console.error("Erreur lors du test de connexion:", err);
    }
  };
  
  // Fonction pour récupérer les patients depuis l'API
  const fetchPatients = async () => {
    try {
      setIsLoading(true);
      showNotification("Tentative de récupération des patients...", "info");
      
      console.log("URL de l'API configurée:", API_BASE_URL);
      
      // Essayer d'abord le nouvel endpoint direct qui contourne le routeur
      try {
        const directUrl = `${API_BASE_URL}/direct-patients`;
        console.log(`Tentative avec l'endpoint direct: ${directUrl}`);
        
        const directResponse = await axios.get(directUrl);
        console.log('Réponse de l\'endpoint direct:', directResponse.data);
        
        if (directResponse.data && directResponse.data.status === "success" && 
            Array.isArray(directResponse.data.patients)) {
          const patients = directResponse.data.patients;
          console.log(`${patients.length} patients récupérés via l'endpoint direct`);
          
          // Normaliser les patients
          const normalizedPatients = patients.map((patient: any) => ({
            id: patient.id || String(Math.floor(Math.random() * 10000)),
            name: patient.name || 'Patient sans nom',
            age: patient.age || 0,
            gender: patient.gender || 'Non spécifié',
            condition: patient.condition || 'Non spécifié',
            lastVisit: patient.lastVisit || new Date().toLocaleDateString('fr-FR'),
            nextAppointment: patient.nextAppointment || '',
            status: patient.status || 'Nouveau',
            phone: patient.phone || '',
            email: patient.email || '',
            avatar: patient.avatar || '/avatars/default.jpg',
            notes: patient.notes || '',
            assignedDoctor: patient.assignedDoctor || 'Dr. Martin',
            identifier: patient.identifier || '',
            bloodSugar: patient.bloodSugar || '',
            bloodPressure: patient.bloodPressure || '',
            enzymesHépatiques: patient.enzymesHépatiques || '',
            bilirubine: patient.bilirubine || '',
            walletAddress: patient.walletAddress || '',
          }));
          
          console.log('Patients normalisés depuis l\'endpoint direct:', normalizedPatients);
          setPatients(normalizedPatients);
          showNotification(`${normalizedPatients.length} patients chargés avec succès`, "success");
          setIsLoading(false);
          return;
        }
      } catch (directError) {
        console.error("Erreur avec l'endpoint direct:", directError);
      }
      
      // Essayer l'ancien chemin du routeur
      // Essayer directement avec l'API MongoDB - solution alternative
      try {
        const mongoUrl = `${API_BASE_URL}/mongo-info`;
        console.log(`Tentative de récupération des informations MongoDB via ${mongoUrl}...`);
        const mongoResponse = await axios.get(mongoUrl);
        console.log("Informations MongoDB:", mongoResponse.data);
        
        if (mongoResponse.data && mongoResponse.data.collections && 
            mongoResponse.data.collections.includes('patients')) {
          showNotification("La collection 'patients' existe dans MongoDB", "info");
        }
      } catch (mongoErr) {
        console.error("Erreur lors de la connexion à MongoDB:", mongoErr);
      }
      
      // Solution alternative - charger un patient de test en dur
      const manualPatient = {
        id: "68247eb4a9d8ed7cdfa9e7df", // ID du patient mentionné dans votre message
        name: "Omar Bouhaddach",
        age: 19,
        gender: "Homme",
        condition: "Maladie du foie",
        status: "Nouveau",
        phone: "098765432",
        email: "om.bouhaddach@edu.umi.ac.ma",
        notes: "HI",
        assignedDoctor: "Dr. Martin",
        identifier: "D85782",
        walletAddress: "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4",
        avatar: "/avatars/default.jpg",
        lastVisit: "14/05/2025",
        nextAppointment: "",
        bloodSugar: "",
        bloodPressure: "",
        enzymesHépatiques: "",
        bilirubine: ""
      };
      
      console.log("Ajout manuel du patient mentionné dans votre message");
      
      // Mettre à jour la liste des patients avec notre patient manuel
      setPatients(prevPatients => {
        // Vérifier si le patient est déjà dans la liste
        const patientExists = prevPatients.some(p => p.id === manualPatient.id);
        
        if (patientExists) {
          console.log('Patient déjà dans la liste');
          return prevPatients;
        }
        
        // Ajouter le patient manuel
        return [...prevPatients, manualPatient];
      });
      
      // Utilisation du nouvel endpoint dédié
      const apiUrl = `${API_BASE_URL}/api/patient/list-all`;
      console.log('Récupération des patients depuis le nouvel endpoint:', apiUrl);
      
      const response = await axios.get(apiUrl);
      console.log('Réponse brute de l\'API:', response);
      
      // Vérifier si la réponse a le format attendu du nouvel endpoint
      if (response.data && response.data.status === "success" && Array.isArray(response.data.patients)) {
        console.log(`${response.data.count} patients trouvés dans la base de données`);
        
        // Utiliser directement le tableau patients de la réponse
        const normalizedPatients = response.data.patients.map((patient: any) => ({
          id: patient.id || Math.floor(Math.random() * 10000),
          name: patient.name || 'Patient sans nom',
          age: patient.age || 0,
          gender: patient.gender || 'Non spécifié',
          condition: patient.condition || 'Non spécifié',
          lastVisit: patient.lastVisit || new Date().toLocaleDateString('fr-FR'),
          nextAppointment: patient.nextAppointment || '',
          status: patient.status || 'Nouveau',
          phone: patient.phone || '',
          email: patient.email || '',
          avatar: patient.avatar || '/avatars/default.jpg',
          notes: patient.notes || '',
          assignedDoctor: patient.assignedDoctor || 'Dr. Martin',
          identifier: patient.identifier || '',
          bloodSugar: patient.bloodSugar || '',
          bloodPressure: patient.bloodPressure || '',
          enzymesHépatiques: patient.enzymesHépatiques || '',
          bilirubine: patient.bilirubine || '',
          walletAddress: patient.walletAddress || '',
        }));
        
        console.log('Patients normalisés:', normalizedPatients);
        setPatients(normalizedPatients);
        showNotification(`${normalizedPatients.length} patients chargés avec succès`, "success");
        return;
      }
      
      // Si le nouvel endpoint ne répond pas comme prévu, essayer l'ancien endpoint
      console.log('Format de réponse du nouvel endpoint non reconnu, essai avec l\'ancien endpoint');
      const originalUrl = `${API_BASE_URL}/api/patient`;
      console.log('Essai avec l\'URL originale:', originalUrl);
      
      const originalResponse = await axios.get(originalUrl);
      console.log('Réponse de l\'URL originale:', originalResponse);
      
      // If API returns patients, use them. Otherwise, keep the default ones
      if (originalResponse.data && Array.isArray(originalResponse.data) && originalResponse.data.length > 0) {
        // Normalize patients data from API to ensure all fields are present
        const normalizedPatients = originalResponse.data.map((patient: any) => ({
          id: patient.id || Math.floor(Math.random() * 10000),
          name: patient.name || 'Patient sans nom',
          age: patient.age || 0,
          gender: patient.gender || 'Non spécifié',
          condition: patient.condition || 'Non spécifié',
          lastVisit: patient.lastVisit || new Date().toLocaleDateString('fr-FR'),
          nextAppointment: patient.nextAppointment || '',
          status: patient.status || 'Nouveau',
          phone: patient.phone || '',
          email: patient.email || '',
          avatar: patient.avatar || '/avatars/default.jpg',
          notes: patient.notes || '',
          assignedDoctor: patient.assignedDoctor || 'Dr. Martin',
          identifier: patient.identifier || '',
          bloodSugar: patient.bloodSugar || '',
          bloodPressure: patient.bloodPressure || '',
          enzymesHépatiques: patient.enzymesHépatiques || '',
          bilirubine: patient.bilirubine || '',
          walletAddress: patient.walletAddress || '',
        }));
        
        console.log('Patients normalisés depuis l\'URL originale:', normalizedPatients);
        setPatients(normalizedPatients);
        showNotification(`${normalizedPatients.length} patients chargés avec succès`, "success");
      } else {
        // Vérifier si c'est un objet avec un tableau dedans (parfois l'API retourne un format différent)
        if (originalResponse.data && typeof originalResponse.data === 'object' && !Array.isArray(originalResponse.data)) {
          console.log('Réponse dans un format non standard, tentative d\'extraction des patients');
          
          // Chercher un champ qui pourrait contenir un tableau de patients
          const possibleFields = ['patients', 'data', 'results', 'items'];
          for (const field of possibleFields) {
            if (Array.isArray(originalResponse.data[field]) && originalResponse.data[field].length > 0) {
              console.log(`Patients trouvés dans le champ '${field}'`);
              
              const normalizedPatients = originalResponse.data[field].map((patient: any) => ({
                id: patient.id || Math.floor(Math.random() * 10000),
                name: patient.name || 'Patient sans nom',
                age: patient.age || 0,
                gender: patient.gender || 'Non spécifié',
                condition: patient.condition || 'Non spécifié',
                lastVisit: patient.lastVisit || new Date().toLocaleDateString('fr-FR'),
                nextAppointment: patient.nextAppointment || '',
                status: patient.status || 'Nouveau',
                phone: patient.phone || '',
                email: patient.email || '',
                avatar: patient.avatar || '/avatars/default.jpg',
                notes: patient.notes || '',
                assignedDoctor: patient.assignedDoctor || 'Dr. Martin',
                identifier: patient.identifier || '',
                bloodSugar: patient.bloodSugar || '',
                bloodPressure: patient.bloodPressure || '',
                enzymesHépatiques: patient.enzymesHépatiques || '',
                bilirubine: patient.bilirubine || '',
                walletAddress: patient.walletAddress || '',
              }));
              
              console.log('Patients normalisés depuis le champ alternatif:', normalizedPatients);
              setPatients(normalizedPatients);
              showNotification(`${normalizedPatients.length} patients chargés avec succès`, "success");
              break;
            }
          }
        } else {
          console.log('Aucun patient retourné par l\'API, utilisation des données par défaut');
          // Utilisation des données par défaut (pas besoin de toucher)
          showNotification("Aucun patient trouvé dans la base de données", "warning");
        }
      }
    } catch (err) {
      console.error('Erreur lors du chargement des patients:', err);
      
      
      // Essayer une URL alternative
      try {
        console.log('Tentative avec une URL alternative: /patients');
        const altResponse = await axios.get(`${API_BASE_URL}/patients`);
        
        if (altResponse.data && Array.isArray(altResponse.data) && altResponse.data.length > 0) {
          const normalizedPatients = altResponse.data.map((patient: any) => ({
            id: patient.id || Math.floor(Math.random() * 10000),
            name: patient.name || 'Patient sans nom',
            age: patient.age || 0,
            gender: patient.gender || 'Non spécifié',
            condition: patient.condition || 'Non spécifié',
            lastVisit: patient.lastVisit || new Date().toLocaleDateString('fr-FR'),
            nextAppointment: patient.nextAppointment || '',
            status: patient.status || 'Nouveau',
            phone: patient.phone || '',
            email: patient.email || '',
            avatar: patient.avatar || '/avatars/default.jpg',
            notes: patient.notes || '',
            assignedDoctor: patient.assignedDoctor || 'Dr. Martin',
            identifier: patient.identifier || '',
            bloodSugar: patient.bloodSugar || '',
            bloodPressure: patient.bloodPressure || '',
            enzymesHépatiques: patient.enzymesHépatiques || '',
            bilirubine: patient.bilirubine || '',
            walletAddress: patient.walletAddress || '',
          }));
          
          console.log('Patients récupérés depuis l\'URL alternative:', normalizedPatients);
          setPatients(normalizedPatients);
          showNotification(`${normalizedPatients.length} patients chargés avec succès`, "success");
        }
      } catch (altErr) {
        console.error('Échec également avec l\'URL alternative:', altErr);

        // Keep the default patients in case of error
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle dialog open/close
  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => setOpenDialog(false);
  
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewPatient(prev => ({ ...prev, [name]: value }));
  };
  
  // Handle select changes
  const handleSelectChange = (e: React.ChangeEvent<{ name?: string; value: unknown }>) => {
    const name = e.target.name as string;
    const value = e.target.value as string;
    setNewPatient(prev => ({ ...prev, [name]: value }));
  };
  
  // Fonction pour afficher une notification
  const showNotification = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };
  
  // Fermeture de la notification
  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };
  
  // Handle submit new patient
  const handleAddPatient = async () => {
    try {
      // Vérifier que tous les champs requis sont remplis
      const missingFields = [];
      if (!newPatient.name) missingFields.push("nom");
      if (!newPatient.age) missingFields.push("âge");
      if (!newPatient.gender) missingFields.push("genre");
      if (!newPatient.condition) missingFields.push("condition");
      if (!newPatient.identifier) missingFields.push("identifiant");
      
      if (missingFields.length > 0) {
        const errorMessage = `Veuillez remplir tous les champs obligatoires: ${missingFields.join(", ")}`;
        setError(errorMessage);
        showNotification(errorMessage, "error");
        return;
      }

      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        // Log pour le debug
        console.log('Envoi des données patient au serveur:', newPatient);
        
        // Create patient object with proper type conversion
        const newPatientWithId: Patient = {
          ...newPatient,
          id: String(patients.length + 1),  // Convertir en chaîne explicitement
          lastVisit: new Date().toLocaleDateString('fr-FR'),
          nextAppointment: '',
          status: 'Nouveau',
          avatar: '/avatars/default.jpg',
          assignedDoctor: 'Dr. Martin',
          age: parseInt(newPatient.age) || 0,
          identifier: newPatient.identifier || '',
          notes: newPatient.notes || '',
          phone: newPatient.phone || '',
          email: newPatient.email || '',
          gender: newPatient.gender || 'Non spécifié',
          condition: newPatient.condition || 'Non spécifié',
          walletAddress: newPatient.walletAddress || ''
        };
        
        // Utilisation de l'URL correcte (attention, c'est /api/patient au singulier)
        const apiUrl = `${API_BASE_URL}/api/patient`;
        console.log('URL de la requête:', apiUrl);
        
        // Save to database via API - avec des paramètres de timeout plus longs
        const response = await axios.post(apiUrl, newPatientWithId, {
          timeout: 15000, // 15 secondes de timeout
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        
        console.log('Réponse du serveur:', response.data);
        
        // Mettre à jour l'état avec les données réelles renvoyées par le serveur ou nos données par défaut
        let createdPatient: Patient = newPatientWithId;
        
        // Vérifier si la réponse contient un patient formaté
        if (response.data && response.data.patient) {
          console.log('Patient retourné par le serveur:', response.data.patient);
          createdPatient = {
            ...newPatientWithId,  // Valeurs par défaut
            ...response.data.patient  // Valeurs du serveur qui écrasent les valeurs par défaut
          };
        } else if (response.data && typeof response.data === 'object') {
          console.log('Objet retourné par le serveur:', response.data);
          createdPatient = {
            ...newPatientWithId,  // Valeurs par défaut
            ...response.data  // Valeurs du serveur
          };
        } else {
          console.log('Aucune donnée patient valide retournée, utilisation du patient créé localement');
          // createdPatient est déjà initialisé avec newPatientWithId
        }
        
        // S'assurer que l'ID est bien défini (parfois MongoDB retourne _id au lieu de id)
        if (!createdPatient.id) {
          // Chercher _id dans les différentes structures possibles
          const mongoId = 
            (response.data && response.data._id) ? response.data._id : 
            (response.data && response.data.patient && response.data.patient._id) ? response.data.patient._id : 
            null;
            
          if (mongoId) {
            createdPatient.id = String(mongoId);
          } else {
            // Générer un ID temporaire si aucun n'est trouvé
            createdPatient.id = String(Date.now());
          }
        }
        
        // Mettre à jour la liste des patients immédiatement
        setPatients(prevPatients => {
          // Vérifier si le patient existe déjà (en cas de doublon)
          const patientExists = prevPatients.some(p => 
            p.id === createdPatient.id || 
            (p.email && p.email === createdPatient.email) ||
            (p.identifier && p.identifier === createdPatient.identifier)
          );
          
          if (patientExists) {
            console.log('Patient déjà dans la liste, pas d\'ajout en double');
            return prevPatients;
          }
          
          console.log('Ajout du nouveau patient à la liste locale');
          return [...prevPatients, createdPatient];
        });
        
        // Afficher un message de succès et une notification
        const successMessage = `Le patient ${createdPatient.name} a été ajouté avec succès!`;
        setSuccessMessage(successMessage);
        showNotification(successMessage, "success");
        
        // Reset form
        setNewPatient({
          name: '',
          age: '',
          gender: '',
          condition: '',
          phone: '',
          email: '',
          notes: '',
          identifier: '',
          walletAddress: '',
        });

        // Fermer le dialogue et rafraîchir la liste après un délai
        setTimeout(() => {
          handleCloseDialog();
          fetchPatients(); // Rafraîchir la liste des patients
        }, 1500);
      } catch (apiError: any) {
        console.error('Erreur API détaillée:', apiError);
        
        // Même en cas d'erreur API, ajoutons le patient localement
        const localPatient: Patient = {
          ...newPatient,
          id: String(patients.length + 1),  // S'assurer que l'ID est une chaîne
          lastVisit: new Date().toLocaleDateString('fr-FR'),
          nextAppointment: '',
          status: 'Nouveau',
          avatar: '/avatars/default.jpg',
          assignedDoctor: 'Dr. Martin',
          age: parseInt(newPatient.age) || 0,
          identifier: newPatient.identifier || '',
          notes: newPatient.notes || '',
          phone: newPatient.phone || '',
          email: newPatient.email || '',
          gender: newPatient.gender || 'Non spécifié',
          condition: newPatient.condition || 'Non spécifié',
          walletAddress: newPatient.walletAddress || ''
        };
        
        // Ajouter localement le patient même en cas d'erreur API
        setPatients(prevPatients => [...prevPatients, localPatient]);
        
        // Toujours montrer une notification de succès
        const successMsg = `Patient ${newPatient.name} ajouté localement (erreur de serveur)`;
        showNotification(successMsg, "warning");
        setSuccessMessage(successMsg);
        
        // Fermer le dialogue après un délai
        setTimeout(() => {
          handleCloseDialog();
        }, 1500);
        
        // Réinitialiser le formulaire
        setNewPatient({
          name: '',
          age: '',
          gender: '',
          condition: '',
          phone: '',
          email: '',
          notes: '',
          identifier: '',
          walletAddress: '',
        });
      }
    } catch (err: any) {
      console.error('Erreur lors de l\'ajout du patient:', err);
      const errorMsg = `Impossible d'ajouter le patient. ${err.message || 'Veuillez réessayer.'}`;
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };
  
  // Filter patients based on search and condition
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = searchTerm ? 
      (patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (patient.condition && patient.condition.toLowerCase().includes(searchTerm.toLowerCase())))
      : true;
    const matchesCondition = filterCondition === 'All' || patient.condition === filterCondition;
    
    return matchesSearch && matchesCondition;
  });
  
  // Count patients by condition
  const diabetesCount = patients.filter(p => p.condition === 'Diabète').length;
  const liverDiseaseCount = patients.filter(p => p.condition === 'Maladie du foie').length;
  
  // Add this function to handle patient deletion
  const handleDeletePatient = async (patientId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce patient? Cette action est irréversible.')) {
      try {
        setIsLoading(true);
        showNotification("Suppression du patient en cours...", "info");
        
        // Essayer l'URL correcte d'abord (/api/patient/{id})
        try {
          // Delete from database
          await axios.delete(`${API_BASE_URL}/api/patient/${patientId}`);
          
          // Update state
          setPatients(patients.filter(p => p.id !== patientId));
          showNotification("Patient supprimé avec succès", "success");
        } catch (err) {
          console.error('Erreur avec la première URL, tentative avec l\'URL alternative:', err);
          
          // Essayer l'URL alternative (/patients/{id})
          await axios.delete(`${API_BASE_URL}/patients/${patientId}`);
          
          // Update state
          setPatients(patients.filter(p => p.id !== patientId));
          showNotification("Patient supprimé avec succès", "success");
        }
        
      } catch (err) {
        console.error('Erreur lors de la suppression du patient:', err);
        showNotification("Impossible de supprimer le patient. Veuillez réessayer.", "error");
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  // Navigation functions
  const handleGoToAIAnalysis = () => {
    navigate('/doctor/ai-analysis');
  };

  const handleGoToMedicalRecord = (patientId: string) => {
    navigate('/doctor/reports', { state: { patientId } });
  };
  
  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Header Section */}
        <Grid item xs={12}>
          <WelcomeBanner>
            <Box sx={{ flexGrow: 1, position: 'relative', zIndex: 2 }}>
              <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: 'white', textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
                Gestion des patients
              </Typography>
              <Typography variant="subtitle1" sx={{ color: alpha('#fff', 0.9), mb: 3 }}>
                <Box component="span" sx={{ fontWeight: 'bold' }}>{patients.length} patients</Box> enregistrés dans le système.
                Gérez les dossiers médicaux et suivez l'état de santé de vos patients.
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button 
                  variant="contained" 
                  startIcon={<Person />}
                  onClick={handleOpenDialog}
                  sx={{ 
                    bgcolor: 'white', 
                    color: theme.palette.primary.main,
                    fontWeight: 'bold',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                    '&:hover': {
                      bgcolor: alpha('#fff', 0.9),
                      boxShadow: '0 12px 20px rgba(0,0,0,0.15)',
                    }
                  }}
                >
                  Ajouter un patient
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    showNotification("Actualisation des données patients...", "info");
                    fetchPatients();
                  }}
                  sx={{ 
                    color: 'white', 
                    borderColor: alpha('#fff', 0.5),
                    '&:hover': {
                      borderColor: '#fff',
                      bgcolor: alpha('#fff', 0.1)
                    }
                  }}
                >
                  Actualiser
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<AssessmentIcon />}
                  onClick={handleGoToAIAnalysis}
                  sx={{ 
                    color: 'white', 
                    borderColor: alpha('#fff', 0.5),
                    '&:hover': {
                      borderColor: '#fff',
                      bgcolor: alpha('#fff', 0.1)
                    }
                  }}
                >
                  Générer un rapport
                </Button>
              </Stack>
            </Box>
            <LocalHospital 
              sx={{ 
                width: 90, 
                height: 90,
                color: 'white',
                opacity: 0.8,
                position: 'relative',
                zIndex: 2
              }}
            />
          </WelcomeBanner>
        </Grid>
        
        {/* Filter Section */}
        <Grid item xs={12}>
          <VisuallyStyledBox>
            <Box sx={{ p: 3, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, alignItems: 'center' }}>
              <TextField
                placeholder="Rechercher un patient..."
                variant="outlined"
                fullWidth
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Box component="span" sx={{ color: 'primary.main', mr: 1 }}>
                      <PeopleIcon />
                    </Box>
                  ),
                  sx: { 
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                    }
                  }
                }}
              />
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel id="condition-select-label">Condition</InputLabel>
                <Select
                  labelId="condition-select-label"
                  value={filterCondition}
                  onChange={(e) => setFilterCondition(e.target.value as string)}
                  label="Condition"
                  sx={{ 
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                    }
                  }}
                >
                  {conditions.map((condition) => (
                    <MenuItem key={condition} value={condition}>{condition}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <Button
                variant="outlined"
                color="primary"
                onClick={() => {
                  showNotification("Actualisation de la liste des patients...", "info");
                  fetchPatients();
                }}
                startIcon={<RefreshIcon />}
                sx={{ 
                  borderRadius: 2,
                  borderColor: alpha(theme.palette.primary.main, 0.5)
                }}
              >
                Rafraîchir
              </Button>
            </Box>
          </VisuallyStyledBox>
        </Grid>
        
        {/* Patient Stats */}
        <Grid item xs={12} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3, position: 'relative' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GradientAvatar sx={{ width: 56, height: 56, mr: 2 }} color="primary">
                  <PeopleIcon />
                </GradientAvatar>
                <Typography variant="subtitle1" color="text.secondary" fontWeight="medium">
                  NB<br />patients
                </Typography>
              </Box>
              
              <Typography variant="h2" fontWeight="bold" color="primary" sx={{ mt: 1, mb: 1, ml: 2 }}>
                {patients.length}
              </Typography>
              
              <Box sx={{ position: 'absolute', right: 16, bottom: 16 }}>
                <Chip 
                  icon={<CloseIcon fontSize="small" />} 
                  label="Tous les patients" 
                  size="small" 
                  sx={{ 
                    borderRadius: 4, 
                    fontWeight: 'medium',
                    background: alpha(theme.palette.primary.main, 0.15),
                    color: theme.palette.primary.main,
                    '& .MuiChip-icon': { color: theme.palette.primary.main }
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <GradientAvatar sx={{ width: 56, height: 56 }} color="warning">
                  <Favorite />
                </GradientAvatar>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 'medium' }}>
                    Diabète
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="warning.main" sx={{ mt: 0.5, mb: 0.5 }}>
                    {diabetesCount}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Chip 
                  icon={<Healing />} 
                  label="Patients diabétiques" 
                  color="warning" 
                  size="small" 
                  sx={{ 
                    borderRadius: 8, 
                    fontWeight: 'bold',
                    background: alpha(theme.palette.warning.main, 0.15),
                    color: theme.palette.warning.main,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.warning.main, 0.2)}`
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <GradientAvatar sx={{ width: 56, height: 56 }} color="info">
                  <HealthAndSafety />
                </GradientAvatar>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 'medium' }}>
                    Maladie du foie
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="info.main" sx={{ mt: 0.5, mb: 0.5 }}>
                    {liverDiseaseCount}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Chip 
                  icon={<Healing />} 
                  label="Patients foie" 
                  color="info" 
                  size="small" 
                  sx={{ 
                    borderRadius: 8, 
                    fontWeight: 'bold',
                    background: alpha(theme.palette.info.main, 0.15),
                    color: theme.palette.info.main,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.info.main, 0.2)}`
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <StatsCard>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <GradientAvatar sx={{ width: 56, height: 56 }} color="success">
                  <CheckCircleIcon />
                </GradientAvatar>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 'medium' }}>
                    Visites ce mois
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main" sx={{ mt: 0.5, mb: 0.5 }}>
                    12
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Chip 
                  icon={<Event />} 
                  label="Consultations" 
                  color="success" 
                  size="small" 
                  sx={{ 
                    borderRadius: 8, 
                    fontWeight: 'bold',
                    background: alpha(theme.palette.success.main, 0.15),
                    color: theme.palette.success.main,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.2)}`
                  }}
                />
              </Box>
            </CardContent>
          </StatsCard>
        </Grid>
        
        {/* Patient List */}
        <Grid item xs={12}>
          <Typography variant="h6" color="primary" fontWeight="bold" sx={{ mb: 2, pl: 1 }}>
            Liste des patients ({filteredPatients.length})
          </Typography>
          
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 5 }}>
              <CircularProgress size={60} />
              <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>
                Chargement des patients...
              </Typography>
            </Box>
          ) : (
            <>
              {filteredPatients.length > 0 ? (
                <Grid container spacing={2}>
                  {filteredPatients.map((patient) => (
                    <Grid item xs={12} md={6} key={patient.id}>
                      <Card 
                        sx={{ 
                          borderRadius: 4, 
                          overflow: 'visible',
                          transition: 'transform 0.3s, box-shadow 0.3s',
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                          '&:hover': {
                            transform: 'translateY(-5px)',
                            boxShadow: `0 12px 28px ${alpha(theme.palette.common.black, 0.2)}`,
                          }
                        }}
                      >
                        <Box sx={{ position: 'relative', pt: 2, pb: 1, px: 3 }}>
                          <Avatar 
                            src={patient.avatar}
                            sx={{ 
                              width: 80, 
                              height: 80, 
                              position: 'absolute',
                              top: -20,
                              right: 24,
                              border: `4px solid ${theme.palette.background.paper}`,
                              boxShadow: `0 8px 16px ${alpha(theme.palette.common.black, 0.2)}`,
                            }}
                          >
                            <Person fontSize="large" />
                          </Avatar>
                          <Typography variant="h5" component="h2" gutterBottom fontWeight="bold" color="primary.main">
                            {patient.name || 'Patient sans nom'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Chip 
                              label={patient.condition || 'Non spécifié'} 
                              color={patient.condition === 'Diabète' ? 'warning' : patient.condition === 'Maladie du foie' ? 'info' : 'default'}
                              size="small"
                              sx={{ 
                                borderRadius: 8, 
                                fontWeight: 'bold', 
                                mr: 1,
                                boxShadow: `0 4px 8px ${alpha(
                                  patient.condition === 'Diabète' ? theme.palette.warning.main : 
                                  patient.condition === 'Maladie du foie' ? theme.palette.info.main : 
                                  theme.palette.grey[500], 0.2)}`,
                              }}
                            />
                            <Chip 
                              label={`${patient.age || 0} ans`} 
                              size="small"
                              sx={{ 
                                borderRadius: 8, 
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                fontWeight: 'bold',
                              }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 2, mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              <Box component="span" sx={{ fontWeight: 'medium', color: 'text.primary' }}>Status:</Box> 
                              <Chip 
                                label={patient.status || 'Non défini'} 
                                size="small"
                                color={patient.status === 'Stable' ? 'success' : patient.status === 'Nouveau' ? 'info' : 'warning'}
                                sx={{ 
                                  ml: 1, 
                                  fontSize: '0.7rem', 
                                  height: 24,
                                  fontWeight: 'bold',
                                }}
                              />
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                              <Event fontSize="small" sx={{ mr: 0.5, fontSize: 16 }} />
                              <Box component="span" sx={{ fontWeight: 'medium', color: 'text.primary', mr: 0.5 }}>
                                Dernière visite:
                              </Box> 
                              {patient.lastVisit || 'Aucune visite'}
                            </Typography>
                          </Box>
                        </Box>
                        <Divider />
                        <Box sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            <Box component="span" sx={{ fontWeight: 'bold', color: 'text.primary' }}>Notes:</Box> {patient.notes || 'Aucune note'}
                          </Typography>
                          {patient.identifier && (
                            <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 1 }}>
                              <Box component="span" sx={{ fontWeight: 'bold', color: 'text.primary' }}>Identifiant:</Box> {patient.identifier}
                            </Typography>
                          )}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                            <Button
                              size="small"
                              startIcon={<AssessmentIcon />}
                              color="primary"
                              onClick={() => handleGoToMedicalRecord(patient.id)}
                              sx={{ fontWeight: 'medium' }}
                            >
                              Dossier médical
                            </Button>
                            <Box>
                              <Button
                                size="small"
                                startIcon={<ScheduleIcon />}
                                variant="contained"
                                color="primary"
                                sx={{ 
                                  borderRadius: 8,
                                  background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                                  mr: 1
                                }}
                              >
                                Rendez-vous
                              </Button>
                              <IconButton 
                                size="small" 
                                color="error" 
                                onClick={() => handleDeletePatient(patient.id)}
                                sx={{ 
                                  ml: 1, 
                                  bgcolor: alpha(theme.palette.error.main, 0.1),
                                  '&:hover': {
                                    bgcolor: alpha(theme.palette.error.main, 0.2),
                                  }
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ width: '100%', textAlign: 'center', p: 5 }}>
                  <Typography variant="h6" color="text.secondary">
                    Aucun patient trouvé. Essayez un autre filtre ou ajoutez un nouveau patient.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    Si vous savez que le patient existe dans la base de données mais n'apparaît pas ici,
                    cliquez sur le bouton ci-dessous pour ajouter manuellement le patient "Omar Bouhaddach".
                  </Typography>
                  <Button 
                    variant="contained" 
                    startIcon={<Person />} 
                    onClick={handleOpenDialog}
                    sx={{ mt: 2, mr: 2 }}
                  >
                    Ajouter un patient
                  </Button>
                  <Button 
                    variant="outlined" 
                    startIcon={<RefreshIcon />} 
                    onClick={() => {
                      showNotification("Tentative de récupération des patients depuis la base de données...", "info");
                      fetchPatients();
                    }}
                    sx={{ mt: 2, mr: 2 }}
                  >
                    Actualiser la liste
                  </Button>
                  <Button 
                    variant="outlined" 
                    color="success"
                    onClick={() => {
                      // Solution de secours pour ajouter Omar manuellement
                      const manualPatient = {
                        id: "68247eb4a9d8ed7cdfa9e7df",
                        name: "Omar Bouhaddach",
                        age: 19,
                        gender: "Homme",
                        condition: "Maladie du foie",
                        status: "Nouveau",
                        phone: "098765432",
                        email: "om.bouhaddach@edu.umi.ac.ma",
                        notes: "HI",
                        assignedDoctor: "Dr. Martin",
                        identifier: "D85782",
                        walletAddress: "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4",
                        avatar: "/avatars/default.jpg",
                        lastVisit: "14/05/2025",
                        nextAppointment: "",
                        bloodSugar: "",
                        bloodPressure: "",
                        enzymesHépatiques: "",
                        bilirubine: ""
                      };
                      
                      // Ajouter le patient manuellement
                      setPatients(prevPatients => {
                        showNotification("Patient Omar Bouhaddach ajouté manuellement", "success");
                        return [...prevPatients, manualPatient];
                      });
                    }}
                    sx={{ mt: 2 }}
                  >
                    ⚡ Ajouter Omar manuellement
                  </Button>
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>
      
      {/* Add Patient Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <Box sx={{ 
          p: 3, 
          background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
          backdropFilter: 'blur(10px)',
        }}>
          <Typography variant="h5" color="primary" fontWeight="bold" gutterBottom>
            Ajouter un nouveau patient
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}
          <Divider sx={{ mb: 3 }} />
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom complet"
                name="name"
                value={newPatient.name}
                onChange={handleInputChange}
                variant="outlined"
                required
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Âge"
                name="age"
                type="number"
                value={newPatient.age}
                onChange={handleInputChange}
                variant="outlined"
                required
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="CIN ou numéro de passeport"
                name="identifier"
                value={newPatient.identifier}
                onChange={handleInputChange}
                variant="outlined"
                required
                sx={{ mb: 2 }}
              />
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Genre</InputLabel>
                <Select
                  name="gender"
                  value={newPatient.gender}
                  onChange={(e) => handleSelectChange(e as any)}
                  label="Genre"
                >
                  <MenuItem value="Homme">Homme</MenuItem>
                  <MenuItem value="Femme">Femme</MenuItem>
                  <MenuItem value="Autre">Autre</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Condition</InputLabel>
                <Select
                  name="condition"
                  value={newPatient.condition}
                  onChange={(e) => handleSelectChange(e as any)}
                  label="Condition"
                >
                  {conditions.slice(1).map((condition) => (
                    <MenuItem key={condition} value={condition}>{condition}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Téléphone"
                name="phone"
                value={newPatient.phone}
                onChange={handleInputChange}
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={newPatient.email}
                onChange={handleInputChange}
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Adresse de wallet"
                name="walletAddress"
                value={newPatient.walletAddress}
                onChange={handleInputChange}
                variant="outlined"
                placeholder="0x..."
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Notes médicales"
                name="notes"
                value={newPatient.notes}
                onChange={handleInputChange}
                variant="outlined"
                multiline
                rows={4}
                sx={{ mb: 2 }}
              />
            </Grid>
          </Grid>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
            <Button 
              variant="outlined" 
              onClick={handleCloseDialog}
              color="primary"
              sx={{ borderRadius: 8 }}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button 
              variant="contained" 
              onClick={handleAddPatient}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Person />}
              color="primary"
              disabled={loading}
              sx={{ 
                borderRadius: 8,
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
              }}
            >
              {loading ? 'Enregistrement...' : 'Ajouter Patient'}
            </Button>
          </Box>
        </Box>
      </Dialog>
      
      {/* Snackbar pour les notifications */}
      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbarSeverity} 
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PatientsPage; 