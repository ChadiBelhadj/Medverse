import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  TablePagination,
  Button,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  useTheme
} from '@mui/material';
import { 
  Download as DownloadIcon, 
  Visibility as VisibilityIcon, 
  Assessment as AssessmentIcon,
  FilterAlt as FilterIcon,
  Share as ShareIcon,
  Info as InfoIcon,
  MedicalServices as MedicalServicesIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Description as DescriptionIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import DashboardLayout from '../../components/DashboardLayout';

interface Report {
  _id: string;
  disease_type: string;
  disease_type_display: string;
  patient_name: string;
  patient_id: string;
  generated_at: string;
  pdf_name: string;
  pdf_url?: string;
  result_id: string;
  report_status: string;
}

const ReportsPage = () => {
  const theme = useTheme();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Récupérer l'identifiant du médecin connecté
  const doctorId = localStorage.getItem('userId');

  // Récupérer les rapports du médecin
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!doctorId) {
          setError("Aucun identifiant de médecin trouvé. Veuillez vous reconnecter.");
          setLoading(false);
          return;
        }
        
        const response = await axios.get(
          `${API_BASE_URL}/reports/doctor/${doctorId}`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
        
        if (response.data && response.data.reports) {
          setReports(response.data.reports);
        } else {
          setReports([]);
        }
      } catch (err: any) {
        console.error('Erreur lors de la récupération des rapports:', err);
        setError(err.response?.data?.detail || err.message || 'Erreur inconnue');
      } finally {
        setLoading(false);
      }
    };
    
    fetchReports();
  }, [doctorId]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDownloadReport = async (report: Report) => {
    try {
      // Pour le moment, utilisons une notification au lieu du téléchargement réel
      alert(`Fonctionnalité en développement: Téléchargement du rapport ${report.pdf_name}`);
      
      // Code pour télécharger le rapport (à implémenter plus tard)
      /*
      const response = await axios.get(
        `${API_BASE_URL}/reports/${report._id}/download`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          responseType: 'blob'
        }
      );
      
      // Créer une URL pour le blob PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Créer un lien pour télécharger le fichier
      const link = document.createElement('a');
      link.href = url;
      link.download = report.pdf_name || `medical-report-${report._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      */
    } catch (err: any) {
      console.error('Erreur lors du téléchargement du rapport:', err);
      alert(`Erreur lors du téléchargement: ${err.message}`);
    }
  };

  const handleViewReport = (report: Report) => {
    setSelectedReport(report);
    setIsPreviewOpen(true);
    // Pour le moment, afficher une alerte
    alert(`Fonctionnalité en développement: Visualisation du rapport ${report.pdf_name}`);
  };

  const getDiseaseTypeColor = (diseaseType: string) => {
    const colors: Record<string, string> = {
      'anemia': theme.palette.error.light,
      'diabetes': theme.palette.warning.light,
      'heart_failure': theme.palette.error.main,
      'liver': theme.palette.warning.main,
      'thyroid': theme.palette.info.light,
      'analysis': theme.palette.primary.light
    };
    
    return colors[diseaseType] || theme.palette.grey[500];
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      // Options pour afficher la date en français
      const options: Intl.DateTimeFormatOptions = { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit'
      };
      return date.toLocaleDateString('fr-FR', options);
    } catch (e) {
      return dateString;
    }
  };

  // Menu items pour le layout
  const menuItems = [
    { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/doctor/dashboard' },
    { text: 'Patients', icon: <PeopleIcon />, path: '/doctor/patients' },
    { text: 'Analyses', icon: <AnalyticsIcon />, path: '/doctor/analysis' },
    { text: 'Rapports', icon: <DescriptionIcon />, path: '/doctor/reports' }
  ];

  return (
    <DashboardLayout title="Rapports Médicaux" menuItems={menuItems}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center' }}>
            <AssessmentIcon sx={{ mr: 1 }} />
            Mes Rapports Médicaux
          </Typography>
          
          <Button 
            variant="contained" 
            startIcon={<FilterIcon />}
            onClick={() => alert('Fonctionnalité de filtrage en développement')}
          >
            Filtrer
          </Button>
        </Box>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>
        ) : reports.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <MedicalServicesIcon sx={{ fontSize: 60, color: 'grey.500', mb: 2 }} />
            <Typography variant="h6" gutterBottom>Aucun rapport trouvé</Typography>
            <Typography variant="body1" color="text.secondary">
              Vous n'avez pas encore généré de rapports médicaux. 
              Analysez des images médicales pour générer des rapports.
            </Typography>
          </Paper>
        ) : (
          <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Type de Rapport</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Date de Génération</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reports
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((report) => (
                      <TableRow key={report._id} hover>
                        <TableCell>
                          <Chip 
                            label={report.disease_type_display || report.disease_type}
                            sx={{ 
                              bgcolor: getDiseaseTypeColor(report.disease_type),
                              color: '#fff',
                              fontWeight: 'bold',
                            }}
                          />
                        </TableCell>
                        <TableCell>{report.patient_name}</TableCell>
                        <TableCell>{formatDate(report.generated_at)}</TableCell>
                        <TableCell>
                          <Chip 
                            label={report.report_status === 'finalized' ? 'Finalisé' : report.report_status === 'draft' ? 'Brouillon' : 'Partagé'}
                            color={report.report_status === 'finalized' ? 'success' : report.report_status === 'draft' ? 'default' : 'primary'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Visualiser">
                            <IconButton 
                              onClick={() => handleViewReport(report)}
                              color="primary"
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Télécharger">
                            <IconButton 
                              onClick={() => handleDownloadReport(report)}
                              color="secondary"
                            >
                              <DownloadIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Partager">
                            <IconButton 
                              onClick={() => alert(`Fonctionnalité de partage en développement`)}
                              color="default"
                            >
                              <ShareIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Détails">
                            <IconButton 
                              onClick={() => alert(`Fonctionnalité de détails en développement`)}
                              color="info"
                            >
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={reports.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Lignes par page:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            />
          </Paper>
        )}
      </Box>
    </DashboardLayout>
  );
};

export default ReportsPage; 