import React, { useState, useEffect } from 'react';
import axios from 'axios';

import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  CardHeader,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  MenuItem,
  Menu,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Tab,
  Tabs,
  ListItemIcon,
  ListItemText,
  useTheme,
  alpha
} from '@mui/material';
import { 
  ExpandMore as ExpandMoreIcon,
  InfoOutlined as InfoIcon,
  DownloadOutlined as DownloadIcon,
  VisibilityOutlined as ViewIcon,
  StorageOutlined as StorageIcon,
  TableView as TableViewIcon,
  Assessment as AssessmentIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  BubbleChart as BubbleChartIcon,
  Timeline as LineChartIcon,
  TableChart as TableChartIcon
} from '@mui/icons-material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Scatter,
  ScatterChart,
  LineChart,
  Line,
  AreaChart,
  Area,
  ZAxis
} from 'recharts';
import { API_BASE_URL } from '../../config';
import { styled } from '@mui/material/styles';

// Styled components
const StyledCard = styled(Card)(({ theme }) => ({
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

// Interface for liver dataset
interface LiverPatientData {
  age: number;
  gender: string;
  totalBilirubin: number;
  directBilirubin: number;
  alkalinePhosphatase: number;
  alamineAminotransferase: number;
  aspartateAminotransferase: number;
  totalProteins: number;
  albumin: number;
  albuminGlobulinRatio: number;
  liverPatient: number;
}

// Mock data (will be replaced with actual API data)
const MOCK_LIVER_DATA: LiverPatientData[] = [
    { age: 65, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 187, alamineAminotransferase: 16, aspartateAminotransferase: 18, totalProteins: 6.8, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 10.9, directBilirubin: 5.5, alkalinePhosphatase: 699, alamineAminotransferase: 64, aspartateAminotransferase: 100, totalProteins: 7.5, albumin: 3.2, albuminGlobulinRatio: 0.74, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 7.3, directBilirubin: 4.1, alkalinePhosphatase: 490, alamineAminotransferase: 60, aspartateAminotransferase: 68, totalProteins: 7.0, albumin: 3.3, albuminGlobulinRatio: 0.89, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.4, alkalinePhosphatase: 182, alamineAminotransferase: 14, aspartateAminotransferase: 20, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 2.0, alkalinePhosphatase: 195, alamineAminotransferase: 27, aspartateAminotransferase: 59, totalProteins: 7.3, albumin: 2.4, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.7, alkalinePhosphatase: 208, alamineAminotransferase: 19, aspartateAminotransferase: 14, totalProteins: 7.6, albumin: 4.4, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 29, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 202, alamineAminotransferase: 14, aspartateAminotransferase: 11, totalProteins: 6.7, albumin: 3.6, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 17, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 202, alamineAminotransferase: 22, aspartateAminotransferase: 19, totalProteins: 7.4, albumin: 4.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 55, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 53, aspartateAminotransferase: 58, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 210, alamineAminotransferase: 51, aspartateAminotransferase: 59, totalProteins: 5.9, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 260, alamineAminotransferase: 31, aspartateAminotransferase: 56, totalProteins: 7.4, albumin: 3.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 64, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 61, aspartateAminotransferase: 58, totalProteins: 7.0, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 74, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.4, alkalinePhosphatase: 214, alamineAminotransferase: 22, aspartateAminotransferase: 30, totalProteins: 8.1, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 61, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 145, alamineAminotransferase: 53, aspartateAminotransferase: 41, totalProteins: 5.8, albumin: 2.7, albuminGlobulinRatio: 0.87, liverPatient: 1 },
    { age: 25, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 183, alamineAminotransferase: 91, aspartateAminotransferase: 53, totalProteins: 5.5, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 342, alamineAminotransferase: 168, aspartateAminotransferase: 441, totalProteins: 7.6, albumin: 4.4, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.5, alkalinePhosphatase: 165, alamineAminotransferase: 15, aspartateAminotransferase: 23, totalProteins: 7.3, albumin: 3.5, albuminGlobulinRatio: 0.92, liverPatient: 0 },
    { age: 40, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 293, alamineAminotransferase: 232, aspartateAminotransferase: 245, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 40, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 293, alamineAminotransferase: 232, aspartateAminotransferase: 245, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 610, alamineAminotransferase: 17, aspartateAminotransferase: 28, totalProteins: 7.3, albumin: 2.6, albuminGlobulinRatio: 0.55, liverPatient: 1 },
    { age: 40, gender: 'nan', totalBilirubin: 1.9, directBilirubin: 1.0, alkalinePhosphatase: 231, alamineAminotransferase: 16, aspartateAminotransferase: 55, totalProteins: 4.3, albumin: 1.6, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 63, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 194, alamineAminotransferase: 52, aspartateAminotransferase: 45, totalProteins: 6.0, albumin: 3.9, albuminGlobulinRatio: 1.85, liverPatient: 0 },
    { age: 34, gender: 'Male', totalBilirubin: 4.1, directBilirubin: 2.0, alkalinePhosphatase: 289, alamineAminotransferase: 875, aspartateAminotransferase: 731, totalProteins: 5.0, albumin: 2.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 34, gender: 'Male', totalBilirubin: 4.1, directBilirubin: 2.0, alkalinePhosphatase: 289, alamineAminotransferase: 875, aspartateAminotransferase: 731, totalProteins: 5.0, albumin: 2.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 34, gender: 'Male', totalBilirubin: 6.2, directBilirubin: 3.0, alkalinePhosphatase: 240, alamineAminotransferase: 1680, aspartateAminotransferase: 850, totalProteins: 7.2, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 20, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 128, alamineAminotransferase: 20, aspartateAminotransferase: 30, totalProteins: 3.9, albumin: 1.9, albuminGlobulinRatio: 0.95, liverPatient: 0 },
    { age: 84, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 13, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 3.2, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 57, gender: 'Male', totalBilirubin: 4.0, directBilirubin: 1.9, alkalinePhosphatase: 190, alamineAminotransferase: 45, aspartateAminotransferase: 111, totalProteins: 5.2, albumin: 1.5, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 156, alamineAminotransferase: 35, aspartateAminotransferase: 44, totalProteins: 4.9, albumin: 2.9, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 187, alamineAminotransferase: 19, aspartateAminotransferase: 23, totalProteins: 5.2, albumin: 2.9, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 38, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 410, alamineAminotransferase: 59, aspartateAminotransferase: 57, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 38, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 410, alamineAminotransferase: 59, aspartateAminotransferase: 57, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 30, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 482, alamineAminotransferase: 102, aspartateAminotransferase: 80, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 17, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 145, alamineAminotransferase: 18, aspartateAminotransferase: 36, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.18, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 263, alamineAminotransferase: 38, aspartateAminotransferase: 66, totalProteins: 5.8, albumin: 2.2, albuminGlobulinRatio: 0.61, liverPatient: 1 },
    { age: 47, gender: 'nan', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 275, alamineAminotransferase: 123, aspartateAminotransferase: 73, totalProteins: 6.2, albumin: 3.3, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 168, alamineAminotransferase: 33, aspartateAminotransferase: 50, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 160, alamineAminotransferase: 42, aspartateAminotransferase: 110, totalProteins: 4.9, albumin: 2.6, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 6.8, directBilirubin: 3.2, alkalinePhosphatase: 630, alamineAminotransferase: 25, aspartateAminotransferase: 47, totalProteins: 6.1, albumin: 2.3, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 415, alamineAminotransferase: 407, aspartateAminotransferase: 576, totalProteins: 6.4, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 85, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 208, alamineAminotransferase: 17, aspartateAminotransferase: 15, totalProteins: 7.0, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.6, alkalinePhosphatase: 275, alamineAminotransferase: 48, aspartateAminotransferase: 178, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 1.8, alkalinePhosphatase: 150, alamineAminotransferase: 36, aspartateAminotransferase: 27, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.34, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 230, alamineAminotransferase: 1630, aspartateAminotransferase: 960, totalProteins: 4.9, albumin: 2.8, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 18.4, directBilirubin: 8.8, alkalinePhosphatase: 206, alamineAminotransferase: 64, aspartateAminotransferase: 178, totalProteins: 6.2, albumin: 1.8, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 170, alamineAminotransferase: 21, aspartateAminotransferase: 14, totalProteins: 5.7, albumin: 2.5, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 34, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 161, alamineAminotransferase: 15, aspartateAminotransferase: 19, totalProteins: 6.6, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 3.1, directBilirubin: 1.6, alkalinePhosphatase: 253, alamineAminotransferase: 80, aspartateAminotransferase: 406, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.5, alkalinePhosphatase: 272, alamineAminotransferase: 31, aspartateAminotransferase: 61, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.5, alkalinePhosphatase: 272, alamineAminotransferase: 31, aspartateAminotransferase: 61, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 26, aspartateAminotransferase: 23, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 48, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 175, alamineAminotransferase: 24, aspartateAminotransferase: 54, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 64, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 145, alamineAminotransferase: 20, aspartateAminotransferase: 24, totalProteins: 5.5, albumin: 3.2, albuminGlobulinRatio: 1.39, liverPatient: 0 },
    { age: 31, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 21, aspartateAminotransferase: 16, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 158, alamineAminotransferase: 37, aspartateAminotransferase: 43, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 158, alamineAminotransferase: 37, aspartateAminotransferase: 43, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 35, aspartateAminotransferase: 97, totalProteins: 5.1, albumin: 2.1, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 259, alamineAminotransferase: 40, aspartateAminotransferase: 86, totalProteins: 6.5, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 470, alamineAminotransferase: 62, aspartateAminotransferase: 88, totalProteins: 5.6, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.2, alkalinePhosphatase: 195, alamineAminotransferase: 55, aspartateAminotransferase: 95, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 215, alamineAminotransferase: 53, aspartateAminotransferase: 58, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 239, alamineAminotransferase: 27, aspartateAminotransferase: 26, totalProteins: 6.3, albumin: 3.7, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 24, aspartateAminotransferase: 17, totalProteins: 6.3, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 19, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 186, alamineAminotransferase: 166, aspartateAminotransferase: 397, totalProteins: 5.5, albumin: 3.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 75, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 20, aspartateAminotransferase: 29, totalProteins: 4.4, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 75, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 27, aspartateAminotransferase: 24, totalProteins: 4.4, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 171, alamineAminotransferase: 22, aspartateAminotransferase: 16, totalProteins: 6.6, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 68, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 145, alamineAminotransferase: 20, aspartateAminotransferase: 22, totalProteins: 5.8, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 29, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 162, alamineAminotransferase: 52, aspartateAminotransferase: 41, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 31, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 518, alamineAminotransferase: 189, aspartateAminotransferase: 17, totalProteins: 5.3, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 68, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 1620, alamineAminotransferase: 95, aspartateAminotransferase: 127, totalProteins: 4.6, albumin: 2.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 146, alamineAminotransferase: 12, aspartateAminotransferase: 24, totalProteins: 6.2, albumin: 3.8, albuminGlobulinRatio: 1.58, liverPatient: 0 },
    { age: 58, gender: 'Female', totalBilirubin: 2.8, directBilirubin: 1.3, alkalinePhosphatase: 670, alamineAminotransferase: 48, aspartateAminotransferase: 79, totalProteins: 4.7, albumin: 1.6, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 915, alamineAminotransferase: 60, aspartateAminotransferase: 142, totalProteins: 4.7, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 29, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 75, alamineAminotransferase: 25, aspartateAminotransferase: 26, totalProteins: 5.1, albumin: 2.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 148, alamineAminotransferase: 14, aspartateAminotransferase: 12, totalProteins: 5.4, albumin: 2.8, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.0, alkalinePhosphatase: 258, alamineAminotransferase: 194, aspartateAminotransferase: 152, totalProteins: 5.4, albumin: 3.0, albuminGlobulinRatio: 1.25, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 237, alamineAminotransferase: 45, aspartateAminotransferase: 31, totalProteins: 7.5, albumin: 4.3, albuminGlobulinRatio: 1.34, liverPatient: 1 },
    { age: 14, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.5, alkalinePhosphatase: 269, alamineAminotransferase: 58, aspartateAminotransferase: 45, totalProteins: 6.7, albumin: 3.9, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 13, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 320, alamineAminotransferase: 28, aspartateAminotransferase: 56, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 58, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 298, alamineAminotransferase: 33, aspartateAminotransferase: 59, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 538, alamineAminotransferase: 33, aspartateAminotransferase: 34, totalProteins: 7.5, albumin: 3.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 4.0, directBilirubin: 1.9, alkalinePhosphatase: 238, alamineAminotransferase: 119, aspartateAminotransferase: 350, totalProteins: 7.1, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 5.7, directBilirubin: 2.8, alkalinePhosphatase: 214, alamineAminotransferase: 412, aspartateAminotransferase: 850, totalProteins: 7.3, albumin: 3.2, albuminGlobulinRatio: 0.78, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 8.6, directBilirubin: 4.0, alkalinePhosphatase: 298, alamineAminotransferase: 412, aspartateAminotransferase: 850, totalProteins: 7.4, albumin: 3.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 2.7, alkalinePhosphatase: 204, alamineAminotransferase: 220, aspartateAminotransferase: 400, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 5.2, directBilirubin: 2.4, alkalinePhosphatase: 168, alamineAminotransferase: 126, aspartateAminotransferase: 202, totalProteins: 6.8, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 75, gender: 'nan', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 4.4, albumin: 2.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 3.8, directBilirubin: 1.5, alkalinePhosphatase: 298, alamineAminotransferase: 102, aspartateAminotransferase: 630, totalProteins: 7.1, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 6.6, directBilirubin: 3.0, alkalinePhosphatase: 215, alamineAminotransferase: 190, aspartateAminotransferase: 950, totalProteins: 4.0, albumin: 1.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 18, gender: 'nan', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 265, alamineAminotransferase: 97, aspartateAminotransferase: 161, totalProteins: 5.9, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 312, alamineAminotransferase: 308, aspartateAminotransferase: 405, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 161, alamineAminotransferase: 27, aspartateAminotransferase: 28, totalProteins: 3.7, albumin: 1.6, albuminGlobulinRatio: 0.76, liverPatient: 0 },
    { age: 27, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 243, alamineAminotransferase: 21, aspartateAminotransferase: 23, totalProteins: 5.3, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 17, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 224, alamineAminotransferase: 36, aspartateAminotransferase: 45, totalProteins: 6.9, albumin: 4.2, albuminGlobulinRatio: 1.55, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 225, alamineAminotransferase: 14, aspartateAminotransferase: 23, totalProteins: 6.1, albumin: 3.3, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 63, gender: 'Male', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 170, alamineAminotransferase: 21, aspartateAminotransferase: 28, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 5.3, directBilirubin: 2.3, alkalinePhosphatase: 145, alamineAminotransferase: 32, aspartateAminotransferase: 92, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 5.3, directBilirubin: 2.3, alkalinePhosphatase: 145, alamineAminotransferase: 32, aspartateAminotransferase: 92, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 6.0, albumin: 2.2, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 6.0, albumin: 2.2, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.1, alkalinePhosphatase: 486, alamineAminotransferase: 25, aspartateAminotransferase: 34, totalProteins: 5.9, albumin: 2.8, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 24, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 11, aspartateAminotransferase: 10, totalProteins: 5.5, albumin: 2.3, albuminGlobulinRatio: 0.71, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 3.2, directBilirubin: 1.6, alkalinePhosphatase: 257, alamineAminotransferase: 33, aspartateAminotransferase: 116, totalProteins: 5.7, albumin: 2.2, albuminGlobulinRatio: 0.62, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 179, alamineAminotransferase: 63, aspartateAminotransferase: 39, totalProteins: 6.1, albumin: 3.3, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 74, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 272, alamineAminotransferase: 24, aspartateAminotransferase: 98, totalProteins: 5.0, albumin: 2.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 3.0, alkalinePhosphatase: 661, alamineAminotransferase: 181, aspartateAminotransferase: 285, totalProteins: 5.7, albumin: 2.3, albuminGlobulinRatio: 0.67, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 7.3, directBilirubin: 3.6, alkalinePhosphatase: 1580, alamineAminotransferase: 88, aspartateAminotransferase: 64, totalProteins: 5.6, albumin: 2.3, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 1630, alamineAminotransferase: 74, aspartateAminotransferase: 149, totalProteins: 5.3, albumin: 2.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 12.7, directBilirubin: 6.2, alkalinePhosphatase: 194, alamineAminotransferase: 2000, aspartateAminotransferase: 2946, totalProteins: 5.7, albumin: 3.3, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 18.0, directBilirubin: 8.2, alkalinePhosphatase: 298, alamineAminotransferase: 1250, aspartateAminotransferase: 1050, totalProteins: 5.4, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 23.0, directBilirubin: 11.3, alkalinePhosphatase: 300, alamineAminotransferase: 482, aspartateAminotransferase: 275, totalProteins: 7.1, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 22.7, directBilirubin: 10.2, alkalinePhosphatase: 290, alamineAminotransferase: 322, aspartateAminotransferase: 113, totalProteins: 6.6, albumin: 2.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 64, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 178, alamineAminotransferase: 17, aspartateAminotransferase: 18, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 177, alamineAminotransferase: 36, aspartateAminotransferase: 29, totalProteins: 6.9, albumin: 4.1, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.5, alkalinePhosphatase: 201, alamineAminotransferase: 45, aspartateAminotransferase: 25, totalProteins: 3.9, albumin: 1.7, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 2.5, alkalinePhosphatase: 802, alamineAminotransferase: 133, aspartateAminotransferase: 88, totalProteins: 6.0, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 64, gender: 'Male', totalBilirubin: 3.0, directBilirubin: 1.4, alkalinePhosphatase: 248, alamineAminotransferase: 46, aspartateAminotransferase: 40, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 1896, alamineAminotransferase: 61, aspartateAminotransferase: 83, totalProteins: 8.0, albumin: 3.9, albuminGlobulinRatio: 0.95, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 2.8, directBilirubin: 1.7, alkalinePhosphatase: 263, alamineAminotransferase: 57, aspartateAminotransferase: 65, totalProteins: 5.1, albumin: 2.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 3.2, directBilirubin: 1.4, alkalinePhosphatase: 512, alamineAminotransferase: 50, aspartateAminotransferase: 58, totalProteins: 6.0, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 70, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 237, alamineAminotransferase: 18, aspartateAminotransferase: 28, totalProteins: 5.8, albumin: 2.5, albuminGlobulinRatio: 0.75, liverPatient: 0 },
    { age: 18, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 199, alamineAminotransferase: 34, aspartateAminotransferase: 31, totalProteins: 6.5, albumin: 3.5, albuminGlobulinRatio: 1.16, liverPatient: 0 },
    { age: 53, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.4, alkalinePhosphatase: 238, alamineAminotransferase: 17, aspartateAminotransferase: 14, totalProteins: 6.6, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.7, alkalinePhosphatase: 178, alamineAminotransferase: 35, aspartateAminotransferase: 36, totalProteins: 6.8, albumin: 3.6, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 11.3, directBilirubin: 5.6, alkalinePhosphatase: 1110, alamineAminotransferase: 1250, aspartateAminotransferase: 4929, totalProteins: 7.0, albumin: 2.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 46, gender: 'nan', totalBilirubin: 4.7, directBilirubin: 2.2, alkalinePhosphatase: 310, alamineAminotransferase: 62, aspartateAminotransferase: 90, totalProteins: 6.4, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 72, aspartateAminotransferase: 140, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 72, aspartateAminotransferase: 140, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 15, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 380, alamineAminotransferase: 25, aspartateAminotransferase: 66, totalProteins: 6.1, albumin: 3.7, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 66, gender: 'Female', totalBilirubin: 4.2, directBilirubin: 2.1, alkalinePhosphatase: 159, alamineAminotransferase: 15, aspartateAminotransferase: 30, totalProteins: 7.1, albumin: 2.2, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.4, alkalinePhosphatase: 332, alamineAminotransferase: 84, aspartateAminotransferase: 139, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.4, alkalinePhosphatase: 332, alamineAminotransferase: 84, aspartateAminotransferase: 139, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 3.5, directBilirubin: 1.5, alkalinePhosphatase: 189, alamineAminotransferase: 63, aspartateAminotransferase: 87, totalProteins: 5.6, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 66, gender: 'Female', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 168, alamineAminotransferase: 21, aspartateAminotransferase: 38, totalProteins: 5.5, albumin: 1.8, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 392, alamineAminotransferase: 20, aspartateAminotransferase: 30, totalProteins: 5.3, albumin: 2.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 20, aspartateAminotransferase: 26, totalProteins: 7.2, albumin: 4.5, albuminGlobulinRatio: 1.66, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 286, alamineAminotransferase: 21, aspartateAminotransferase: 27, totalProteins: 7.1, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 180, alamineAminotransferase: 30, aspartateAminotransferase: 42, totalProteins: 6.9, albumin: 3.8, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.8, alkalinePhosphatase: 218, alamineAminotransferase: 18, aspartateAminotransferase: 20, totalProteins: 5.9, albumin: 2.9, albuminGlobulinRatio: 0.96, liverPatient: 1 },
    { age: 46, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 20, aspartateAminotransferase: 40, totalProteins: 6.0, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 178, alamineAminotransferase: 26, aspartateAminotransferase: 27, totalProteins: 6.5, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 34, gender: 'Male', totalBilirubin: 5.9, directBilirubin: 2.5, alkalinePhosphatase: 290, alamineAminotransferase: 45, aspartateAminotransferase: 233, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 34, gender: 'Male', totalBilirubin: 8.7, directBilirubin: 4.0, alkalinePhosphatase: 298, alamineAminotransferase: 58, aspartateAminotransferase: 138, totalProteins: 5.8, albumin: 2.4, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 462, alamineAminotransferase: 70, aspartateAminotransferase: 82, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 196, alamineAminotransferase: 20, aspartateAminotransferase: 35, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 196, alamineAminotransferase: 20, aspartateAminotransferase: 35, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 282, alamineAminotransferase: 36, aspartateAminotransferase: 32, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 11.0, directBilirubin: 4.9, alkalinePhosphatase: 750, alamineAminotransferase: 140, aspartateAminotransferase: 350, totalProteins: 5.5, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 11.5, directBilirubin: 5.0, alkalinePhosphatase: 1050, alamineAminotransferase: 99, aspartateAminotransferase: 187, totalProteins: 6.2, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 2.7, alkalinePhosphatase: 599, alamineAminotransferase: 43, aspartateAminotransferase: 66, totalProteins: 5.4, albumin: 1.8, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.9, alkalinePhosphatase: 180, alamineAminotransferase: 42, aspartateAminotransferase: 62, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.9, alkalinePhosphatase: 180, alamineAminotransferase: 42, aspartateAminotransferase: 62, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 4.5, directBilirubin: 2.3, alkalinePhosphatase: 282, alamineAminotransferase: 13, aspartateAminotransferase: 74, totalProteins: 7.0, albumin: 2.4, albuminGlobulinRatio: 0.52, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 75.0, directBilirubin: 3.6, alkalinePhosphatase: 332, alamineAminotransferase: 40, aspartateAminotransferase: 66, totalProteins: 6.2, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 47, gender: 'Female', totalBilirubin: 3.0, directBilirubin: 1.5, alkalinePhosphatase: 292, alamineAminotransferase: 64, aspartateAminotransferase: 67, totalProteins: 5.6, albumin: 1.8, albuminGlobulinRatio: 0.47, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 22.8, directBilirubin: 12.6, alkalinePhosphatase: 962, alamineAminotransferase: 53, aspartateAminotransferase: 41, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.0, alkalinePhosphatase: 950, alamineAminotransferase: 33, aspartateAminotransferase: 32, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 200, alamineAminotransferase: 28, aspartateAminotransferase: 37, totalProteins: 6.2, albumin: 3.0, albuminGlobulinRatio: 0.93, liverPatient: 1 },
    { age: 44, gender: 'Female', totalBilirubin: 1.9, directBilirubin: 0.6, alkalinePhosphatase: 298, alamineAminotransferase: 378, aspartateAminotransferase: 602, totalProteins: 6.6, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 14.1, directBilirubin: 7.6, alkalinePhosphatase: 750, alamineAminotransferase: 35, aspartateAminotransferase: 63, totalProteins: 5.0, albumin: 1.6, albuminGlobulinRatio: 0.47, liverPatient: 1 },
    { age: 31, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 34, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 31, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 34, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 31, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 43, aspartateAminotransferase: 31, totalProteins: 7.3, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 482, alamineAminotransferase: 112, aspartateAminotransferase: 99, totalProteins: 5.7, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 14.8, directBilirubin: 9.0, alkalinePhosphatase: 1020, alamineAminotransferase: 71, aspartateAminotransferase: 42, totalProteins: 5.3, albumin: 2.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 10.6, directBilirubin: 5.0, alkalinePhosphatase: 562, alamineAminotransferase: 37, aspartateAminotransferase: 29, totalProteins: 5.1, albumin: 1.8, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 8.0, directBilirubin: 4.6, alkalinePhosphatase: 386, alamineAminotransferase: 30, aspartateAminotransferase: 25, totalProteins: 5.5, albumin: 1.8, albuminGlobulinRatio: 0.48, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 2.8, directBilirubin: 1.3, alkalinePhosphatase: 250, alamineAminotransferase: 23, aspartateAminotransferase: 29, totalProteins: 2.7, albumin: 0.9, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 218, alamineAminotransferase: 33, aspartateAminotransferase: 37, totalProteins: 3.0, albumin: 1.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 170, alamineAminotransferase: 36, aspartateAminotransferase: 43, totalProteins: 3.8, albumin: 1.4, albuminGlobulinRatio: 0.58, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 171, alamineAminotransferase: 20, aspartateAminotransferase: 17, totalProteins: 5.4, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 64, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.4, alkalinePhosphatase: 201, alamineAminotransferase: 18, aspartateAminotransferase: 19, totalProteins: 6.9, albumin: 4.1, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.4, alkalinePhosphatase: 298, alamineAminotransferase: 60, aspartateAminotransferase: 103, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 3.2, directBilirubin: 1.8, alkalinePhosphatase: 750, alamineAminotransferase: 79, aspartateAminotransferase: 145, totalProteins: 7.8, albumin: 3.2, albuminGlobulinRatio: 0.69, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 1.0, alkalinePhosphatase: 191, alamineAminotransferase: 114, aspartateAminotransferase: 247, totalProteins: 4.0, albumin: 1.6, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 614, alamineAminotransferase: 42, aspartateAminotransferase: 38, totalProteins: 4.5, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 218, alamineAminotransferase: 32, aspartateAminotransferase: 28, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 6.3, directBilirubin: 3.2, alkalinePhosphatase: 314, alamineAminotransferase: 118, aspartateAminotransferase: 114, totalProteins: 6.6, albumin: 3.7, albuminGlobulinRatio: 1.27, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 3.0, alkalinePhosphatase: 257, alamineAminotransferase: 107, aspartateAminotransferase: 104, totalProteins: 6.6, albumin: 3.5, albuminGlobulinRatio: 1.12, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 2.3, directBilirubin: 0.6, alkalinePhosphatase: 272, alamineAminotransferase: 79, aspartateAminotransferase: 51, totalProteins: 6.6, albumin: 3.5, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 206, alamineAminotransferase: 30, aspartateAminotransferase: 25, totalProteins: 6.0, albumin: 3.1, albuminGlobulinRatio: 1.06, liverPatient: 0 },
    { age: 49, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.6, alkalinePhosphatase: 209, alamineAminotransferase: 48, aspartateAminotransferase: 32, totalProteins: 5.7, albumin: 3.0, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.0, alkalinePhosphatase: 1124, alamineAminotransferase: 30, aspartateAminotransferase: 54, totalProteins: 5.2, albumin: 1.9, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.1, alkalinePhosphatase: 664, alamineAminotransferase: 52, aspartateAminotransferase: 104, totalProteins: 6.0, albumin: 2.1, albuminGlobulinRatio: 0.53, liverPatient: 1 },
    { age: 26, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 142, alamineAminotransferase: 12, aspartateAminotransferase: 32, totalProteins: 5.7, albumin: 2.4, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 169, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 6.1, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 7, gender: 'Female', totalBilirubin: 27.2, directBilirubin: 11.8, alkalinePhosphatase: 1420, alamineAminotransferase: 790, aspartateAminotransferase: 1050, totalProteins: 6.1, albumin: 2.0, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 218, alamineAminotransferase: 50, aspartateAminotransferase: 53, totalProteins: 5.0, albumin: 2.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 145, alamineAminotransferase: 19, aspartateAminotransferase: 23, totalProteins: 6.1, albumin: 3.1, albuminGlobulinRatio: 1.03, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 142, alamineAminotransferase: 27, aspartateAminotransferase: 21, totalProteins: 6.4, albumin: 3.5, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 135, alamineAminotransferase: 27, aspartateAminotransferase: 26, totalProteins: 6.4, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 2.5, directBilirubin: 1.2, alkalinePhosphatase: 163, alamineAminotransferase: 28, aspartateAminotransferase: 22, totalProteins: 7.6, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 3.6, directBilirubin: 1.8, alkalinePhosphatase: 285, alamineAminotransferase: 50, aspartateAminotransferase: 60, totalProteins: 7.0, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 1.7, alkalinePhosphatase: 350, alamineAminotransferase: 950, aspartateAminotransferase: 1500, totalProteins: 6.7, albumin: 3.8, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 20, aspartateAminotransferase: 14, totalProteins: 4.1, albumin: 2.4, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 219, alamineAminotransferase: 60, aspartateAminotransferase: 180, totalProteins: 7.0, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 22, gender: 'nan', totalBilirubin: 2.7, directBilirubin: 1.0, alkalinePhosphatase: 160, alamineAminotransferase: 82, aspartateAminotransferase: 127, totalProteins: 5.5, albumin: 3.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 8, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 401, alamineAminotransferase: 25, aspartateAminotransferase: 58, totalProteins: 7.5, albumin: 3.4, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 1.0, alkalinePhosphatase: 180, alamineAminotransferase: 18, aspartateAminotransferase: 34, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 100, alamineAminotransferase: 17, aspartateAminotransferase: 148, totalProteins: 5.0, albumin: 3.3, albuminGlobulinRatio: 1.9, liverPatient: 0 },
    { age: 55, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 116, alamineAminotransferase: 36, aspartateAminotransferase: 16, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 49, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 159, alamineAminotransferase: 30, aspartateAminotransferase: 31, totalProteins: 7.0, albumin: 4.3, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 6, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 289, alamineAminotransferase: 38, aspartateAminotransferase: 30, totalProteins: 4.8, albumin: 2.0, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 37, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 125, alamineAminotransferase: 41, aspartateAminotransferase: 39, totalProteins: 6.4, albumin: 3.4, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 147, alamineAminotransferase: 27, aspartateAminotransferase: 46, totalProteins: 5.0, albumin: 2.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 47, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 38, aspartateAminotransferase: 24, totalProteins: 7.3, albumin: 4.3, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 47, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 265, alamineAminotransferase: 40, aspartateAminotransferase: 28, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 175, alamineAminotransferase: 20, aspartateAminotransferase: 19, totalProteins: 7.1, albumin: 4.5, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 70, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.5, alkalinePhosphatase: 400, alamineAminotransferase: 56, aspartateAminotransferase: 44, totalProteins: 5.7, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 120, alamineAminotransferase: 45, aspartateAminotransferase: 51, totalProteins: 7.9, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 173, alamineAminotransferase: 38, aspartateAminotransferase: 62, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 68, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 186, alamineAminotransferase: 18, aspartateAminotransferase: 15, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 65, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 202, alamineAminotransferase: 26, aspartateAminotransferase: 13, totalProteins: 5.3, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 26, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 61, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.6, alkalinePhosphatase: 196, alamineAminotransferase: 61, aspartateAminotransferase: 85, totalProteins: 6.7, albumin: 3.8, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 61, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 282, alamineAminotransferase: 85, aspartateAminotransferase: 231, totalProteins: 8.5, albumin: 4.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.6, alkalinePhosphatase: 157, alamineAminotransferase: 149, aspartateAminotransferase: 156, totalProteins: 7.9, albumin: 3.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.4, alkalinePhosphatase: 2110, alamineAminotransferase: 48, aspartateAminotransferase: 89, totalProteins: 6.2, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 40, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 285, alamineAminotransferase: 32, aspartateAminotransferase: 27, totalProteins: 7.7, albumin: 3.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.6, alkalinePhosphatase: 360, alamineAminotransferase: 230, aspartateAminotransferase: 298, totalProteins: 4.5, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 300, alamineAminotransferase: 57, aspartateAminotransferase: 40, totalProteins: 7.9, albumin: 3.8, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 35, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 158, alamineAminotransferase: 20, aspartateAminotransferase: 16, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 35, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 40, aspartateAminotransferase: 35, totalProteins: 7.3, albumin: 4.7, albuminGlobulinRatio: 1.8, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 32, aspartateAminotransferase: 30, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 29, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 30, aspartateAminotransferase: 23, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 316, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 8.5, albumin: 5.5, albuminGlobulinRatio: 1.8, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 218, alamineAminotransferase: 20, aspartateAminotransferase: 19, totalProteins: 6.3, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 15, aspartateAminotransferase: 18, totalProteins: 6.1, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 25, aspartateAminotransferase: 28, totalProteins: 5.9, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 202, alamineAminotransferase: 37, aspartateAminotransferase: 29, totalProteins: 5.0, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.3, alkalinePhosphatase: 498, alamineAminotransferase: 28, aspartateAminotransferase: 25, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 1.3, alkalinePhosphatase: 480, alamineAminotransferase: 38, aspartateAminotransferase: 22, totalProteins: 6.5, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.8, alkalinePhosphatase: 680, alamineAminotransferase: 37, aspartateAminotransferase: 40, totalProteins: 5.9, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 258, alamineAminotransferase: 48, aspartateAminotransferase: 40, totalProteins: 7.0, albumin: 3.9, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 38, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 152, alamineAminotransferase: 90, aspartateAminotransferase: 21, totalProteins: 7.1, albumin: 4.2, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.7, alkalinePhosphatase: 859, alamineAminotransferase: 89, aspartateAminotransferase: 48, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 901, alamineAminotransferase: 23, aspartateAminotransferase: 17, totalProteins: 6.2, albumin: 3.5, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 44, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 335, alamineAminotransferase: 148, aspartateAminotransferase: 86, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 31, aspartateAminotransferase: 34, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 30.5, directBilirubin: 14.2, alkalinePhosphatase: 285, alamineAminotransferase: 65, aspartateAminotransferase: 130, totalProteins: 5.2, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 16.4, directBilirubin: 8.9, alkalinePhosphatase: 245, alamineAminotransferase: 56, aspartateAminotransferase: 87, totalProteins: 5.4, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 7.0, alkalinePhosphatase: 505, alamineAminotransferase: 205, aspartateAminotransferase: 140, totalProteins: 7.5, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 228, alamineAminotransferase: 55, aspartateAminotransferase: 54, totalProteins: 6.9, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 247, alamineAminotransferase: 55, aspartateAminotransferase: 92, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 0 },
    { age: 4, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 348, alamineAminotransferase: 30, aspartateAminotransferase: 34, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 62, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 195, alamineAminotransferase: 38, aspartateAminotransferase: 54, totalProteins: 6.3, albumin: 3.8, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 43, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 140, alamineAminotransferase: 12, aspartateAminotransferase: 29, totalProteins: 7.4, albumin: 3.5, albuminGlobulinRatio: 1.8, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 14.5, directBilirubin: 6.4, alkalinePhosphatase: 358, alamineAminotransferase: 50, aspartateAminotransferase: 75, totalProteins: 5.7, albumin: 2.1, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 110, alamineAminotransferase: 15, aspartateAminotransferase: 20, totalProteins: 2.8, albumin: 1.6, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 37, gender: 'nan', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 235, alamineAminotransferase: 96, aspartateAminotransferase: 54, totalProteins: 9.5, albumin: 4.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 4, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 460, alamineAminotransferase: 152, aspartateAminotransferase: 231, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 18.5, directBilirubin: 9.5, alkalinePhosphatase: 380, alamineAminotransferase: 390, aspartateAminotransferase: 500, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 262, alamineAminotransferase: 15, aspartateAminotransferase: 18, totalProteins: 9.6, albumin: 4.7, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 196, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 180, alamineAminotransferase: 22, aspartateAminotransferase: 19, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 25, aspartateAminotransferase: 20, totalProteins: 6.4, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.8, alkalinePhosphatase: 190, alamineAminotransferase: 45, aspartateAminotransferase: 40, totalProteins: 6.0, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 123, alamineAminotransferase: 56, aspartateAminotransferase: 48, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 18, aspartateAminotransferase: 15, totalProteins: 7.4, albumin: 4.2, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 12, aspartateAminotransferase: 14, totalProteins: 7.0, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.7, alkalinePhosphatase: 316, alamineAminotransferase: 10, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 2.1, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 18, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 300, alamineAminotransferase: 30, aspartateAminotransferase: 48, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 13, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.5, alkalinePhosphatase: 575, alamineAminotransferase: 29, aspartateAminotransferase: 24, totalProteins: 7.9, albumin: 3.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 34, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 15, aspartateAminotransferase: 12, totalProteins: 8.6, albumin: 4.7, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 43, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.6, alkalinePhosphatase: 155, alamineAminotransferase: 15, aspartateAminotransferase: 20, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 50, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 239, alamineAminotransferase: 16, aspartateAminotransferase: 39, totalProteins: 7.5, albumin: 3.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 4.5, directBilirubin: 2.3, alkalinePhosphatase: 315, alamineAminotransferase: 120, aspartateAminotransferase: 105, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 250, alamineAminotransferase: 48, aspartateAminotransferase: 44, totalProteins: 8.6, albumin: 4.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 174, alamineAminotransferase: 32, aspartateAminotransferase: 14, totalProteins: 7.8, albumin: 4.2, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 245, alamineAminotransferase: 22, aspartateAminotransferase: 24, totalProteins: 7.1, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 23, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 191, alamineAminotransferase: 37, aspartateAminotransferase: 41, totalProteins: 7.7, albumin: 4.3, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 22, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.0, alkalinePhosphatase: 340, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 8.3, albumin: 4.5, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 78, aspartateAminotransferase: 41, totalProteins: 8.0, albumin: 3.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 74, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 234, alamineAminotransferase: 16, aspartateAminotransferase: 19, totalProteins: 7.9, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 25, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 159, alamineAminotransferase: 24, aspartateAminotransferase: 25, totalProteins: 6.9, albumin: 4.4, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 31, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 26, aspartateAminotransferase: 15, totalProteins: 7.9, albumin: 3.8, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 24, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 195, alamineAminotransferase: 40, aspartateAminotransferase: 35, totalProteins: 7.4, albumin: 4.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 58, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 180, alamineAminotransferase: 32, aspartateAminotransferase: 25, totalProteins: 8.2, albumin: 4.4, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 51, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 280, alamineAminotransferase: 21, aspartateAminotransferase: 30, totalProteins: 6.7, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 1.7, directBilirubin: 0.6, alkalinePhosphatase: 430, alamineAminotransferase: 28, aspartateAminotransferase: 32, totalProteins: 6.8, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 206, alamineAminotransferase: 18, aspartateAminotransferase: 17, totalProteins: 8.4, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 55, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 155, alamineAminotransferase: 21, aspartateAminotransferase: 17, totalProteins: 6.9, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 195, alamineAminotransferase: 36, aspartateAminotransferase: 16, totalProteins: 7.9, albumin: 3.7, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 1.0, alkalinePhosphatase: 588, alamineAminotransferase: 74, aspartateAminotransferase: 113, totalProteins: 7.3, albumin: 2.4, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 174, alamineAminotransferase: 21, aspartateAminotransferase: 47, totalProteins: 4.6, albumin: 2.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.7, alkalinePhosphatase: 527, alamineAminotransferase: 178, aspartateAminotransferase: 250, totalProteins: 8.0, albumin: 4.2, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 22, totalProteins: 8.1, albumin: 4.6, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 23.2, directBilirubin: 12.6, alkalinePhosphatase: 574, alamineAminotransferase: 43, aspartateAminotransferase: 47, totalProteins: 7.2, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 7.9, albumin: 4.5, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.9, alkalinePhosphatase: 195, alamineAminotransferase: 24, aspartateAminotransferase: 65, totalProteins: 7.8, albumin: 4.3, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 179, alamineAminotransferase: 18, aspartateAminotransferase: 21, totalProteins: 6.7, albumin: 3.7, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 44, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 29, aspartateAminotransferase: 82, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 42, aspartateAminotransferase: 30, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 3.7, directBilirubin: 2.2, alkalinePhosphatase: 216, alamineAminotransferase: 179, aspartateAminotransferase: 232, totalProteins: 7.8, albumin: 4.5, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 14, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 21, aspartateAminotransferase: 16, totalProteins: 8.1, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 30, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 63, alamineAminotransferase: 31, aspartateAminotransferase: 27, totalProteins: 5.8, albumin: 3.4, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 30, aspartateAminotransferase: 58, totalProteins: 5.2, albumin: 2.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.5, alkalinePhosphatase: 205, alamineAminotransferase: 36, aspartateAminotransferase: 34, totalProteins: 7.1, albumin: 3.9, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 12, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 302, alamineAminotransferase: 47, aspartateAminotransferase: 67, totalProteins: 6.7, albumin: 3.5, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 171, alamineAminotransferase: 42, aspartateAminotransferase: 37, totalProteins: 5.4, albumin: 2.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 27, aspartateAminotransferase: 23, totalProteins: 6.7, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 36, gender: 'Female', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 358, alamineAminotransferase: 160, aspartateAminotransferase: 90, totalProteins: 8.3, albumin: 4.4, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 24, gender: 'Male', totalBilirubin: 3.3, directBilirubin: 1.6, alkalinePhosphatase: 174, alamineAminotransferase: 11, aspartateAminotransferase: 33, totalProteins: 7.6, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 43, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 29, aspartateAminotransferase: 20, totalProteins: 6.0, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 211, alamineAminotransferase: 14, aspartateAminotransferase: 23, totalProteins: 7.3, albumin: 4.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.9, alkalinePhosphatase: 157, alamineAminotransferase: 54, aspartateAminotransferase: 68, totalProteins: 6.1, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.6, alkalinePhosphatase: 210, alamineAminotransferase: 62, aspartateAminotransferase: 56, totalProteins: 5.4, albumin: 2.2, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 7.1, directBilirubin: 3.3, alkalinePhosphatase: 258, alamineAminotransferase: 80, aspartateAminotransferase: 113, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 36, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 21, aspartateAminotransferase: 25, totalProteins: 5.9, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 13, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 350, alamineAminotransferase: 17, aspartateAminotransferase: 24, totalProteins: 7.4, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 13, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 182, alamineAminotransferase: 24, aspartateAminotransferase: 19, totalProteins: 8.9, albumin: 4.9, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 6.7, directBilirubin: 3.6, alkalinePhosphatase: 458, alamineAminotransferase: 198, aspartateAminotransferase: 143, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 2.5, directBilirubin: 1.2, alkalinePhosphatase: 375, alamineAminotransferase: 85, aspartateAminotransferase: 68, totalProteins: 6.4, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 405, alamineAminotransferase: 79, aspartateAminotransferase: 50, totalProteins: 6.1, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.4, alkalinePhosphatase: 215, alamineAminotransferase: 50, aspartateAminotransferase: 30, totalProteins: 5.9, albumin: 2.6, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 206, alamineAminotransferase: 44, aspartateAminotransferase: 33, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 36, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 650, alamineAminotransferase: 70, aspartateAminotransferase: 138, totalProteins: 6.6, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 36, aspartateAminotransferase: 32, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 70, gender: 'Male', totalBilirubin: 3.1, directBilirubin: 1.6, alkalinePhosphatase: 198, alamineAminotransferase: 40, aspartateAminotransferase: 28, totalProteins: 5.6, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 195, alamineAminotransferase: 60, aspartateAminotransferase: 40, totalProteins: 8.2, albumin: 5.0, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 230, alamineAminotransferase: 32, aspartateAminotransferase: 44, totalProteins: 5.6, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 115, alamineAminotransferase: 14, aspartateAminotransferase: 11, totalProteins: 6.9, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 49, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 19, aspartateAminotransferase: 15, totalProteins: 6.6, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 37, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 145, alamineAminotransferase: 62, aspartateAminotransferase: 58, totalProteins: 5.7, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 195, alamineAminotransferase: 41, aspartateAminotransferase: 38, totalProteins: 5.3, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 26, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 144, alamineAminotransferase: 36, aspartateAminotransferase: 33, totalProteins: 8.2, albumin: 4.3, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.8, alkalinePhosphatase: 621, alamineAminotransferase: 110, aspartateAminotransferase: 176, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 150, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 7.5, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 19, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.8, alkalinePhosphatase: 178, alamineAminotransferase: 13, aspartateAminotransferase: 26, totalProteins: 8.0, albumin: 4.6, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 256, alamineAminotransferase: 21, aspartateAminotransferase: 30, totalProteins: 8.5, albumin: 3.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 0.7, alkalinePhosphatase: 205, alamineAminotransferase: 50, aspartateAminotransferase: 38, totalProteins: 6.8, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 176, alamineAminotransferase: 28, aspartateAminotransferase: 34, totalProteins: 5.6, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 69, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 146, alamineAminotransferase: 42, aspartateAminotransferase: 70, totalProteins: 8.4, albumin: 4.9, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 65, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 23, aspartateAminotransferase: 28, totalProteins: 6.8, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 55, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 215, alamineAminotransferase: 21, aspartateAminotransferase: 15, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 42, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 26, aspartateAminotransferase: 29, totalProteins: 8.5, albumin: 4.4, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 183, alamineAminotransferase: 33, aspartateAminotransferase: 57, totalProteins: 6.8, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 176, alamineAminotransferase: 28, aspartateAminotransferase: 43, totalProteins: 5.3, albumin: 2.4, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 16, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 418, alamineAminotransferase: 28, aspartateAminotransferase: 35, totalProteins: 7.2, albumin: 4.1, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 271, alamineAminotransferase: 45, aspartateAminotransferase: 52, totalProteins: 6.1, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 42, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 22, aspartateAminotransferase: 20, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 130, alamineAminotransferase: 24, aspartateAminotransferase: 25, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 22.6, directBilirubin: 11.4, alkalinePhosphatase: 558, alamineAminotransferase: 30, aspartateAminotransferase: 37, totalProteins: 7.8, albumin: 3.4, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 135, alamineAminotransferase: 30, aspartateAminotransferase: 29, totalProteins: 7.2, albumin: 4.4, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 326, alamineAminotransferase: 29, aspartateAminotransferase: 17, totalProteins: 8.7, albumin: 5.5, albuminGlobulinRatio: 1.7, liverPatient: 1 },
    { age: 25, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 140, alamineAminotransferase: 32, aspartateAminotransferase: 25, totalProteins: 7.6, albumin: 4.3, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 56, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 145, alamineAminotransferase: 26, aspartateAminotransferase: 23, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 47, gender: 'Male', totalBilirubin: 3.5, directBilirubin: 1.6, alkalinePhosphatase: 206, alamineAminotransferase: 32, aspartateAminotransferase: 31, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 168, alamineAminotransferase: 35, aspartateAminotransferase: 33, totalProteins: 7.0, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 20, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 12, aspartateAminotransferase: 13, totalProteins: 6.1, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 50, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 192, alamineAminotransferase: 20, aspartateAminotransferase: 41, totalProteins: 7.3, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 16, aspartateAminotransferase: 22, totalProteins: 7.3, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 331, alamineAminotransferase: 36, aspartateAminotransferase: 53, totalProteins: 7.3, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 28, aspartateAminotransferase: 43, totalProteins: 8.1, albumin: 3.3, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 172, alamineAminotransferase: 27, aspartateAminotransferase: 22, totalProteins: 6.7, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 60, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 159, alamineAminotransferase: 10, aspartateAminotransferase: 12, totalProteins: 4.9, albumin: 2.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 34, gender: 'Male', totalBilirubin: 3.7, directBilirubin: 2.1, alkalinePhosphatase: 490, alamineAminotransferase: 115, aspartateAminotransferase: 91, totalProteins: 6.5, albumin: 2.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 29, aspartateAminotransferase: 30, totalProteins: 7.4, albumin: 4.1, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.4, alkalinePhosphatase: 105, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 7.5, albumin: 4.2, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 51, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 160, alamineAminotransferase: 34, aspartateAminotransferase: 20, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 160, alamineAminotransferase: 31, aspartateAminotransferase: 40, totalProteins: 7.3, albumin: 3.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 102, alamineAminotransferase: 31, aspartateAminotransferase: 35, totalProteins: 6.3, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 148, alamineAminotransferase: 23, aspartateAminotransferase: 35, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 25, aspartateAminotransferase: 20, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 7.5, directBilirubin: 4.3, alkalinePhosphatase: 149, alamineAminotransferase: 94, aspartateAminotransferase: 92, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 580, alamineAminotransferase: 142, aspartateAminotransferase: 68, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 37, aspartateAminotransferase: 56, totalProteins: 5.9, albumin: 2.5, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 140, alamineAminotransferase: 24, aspartateAminotransferase: 20, totalProteins: 6.3, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 74, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 175, alamineAminotransferase: 30, aspartateAminotransferase: 32, totalProteins: 6.4, albumin: 3.4, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 78, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 152, alamineAminotransferase: 28, aspartateAminotransferase: 70, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 25, aspartateAminotransferase: 50, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 137, aspartateAminotransferase: 145, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 66, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 24, aspartateAminotransferase: 20, totalProteins: 6.4, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 7.3, directBilirubin: 3.7, alkalinePhosphatase: 92, alamineAminotransferase: 44, aspartateAminotransferase: 236, totalProteins: 6.8, albumin: 1.6, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 162, alamineAminotransferase: 155, aspartateAminotransferase: 108, totalProteins: 8.1, albumin: 4.0, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 199, alamineAminotransferase: 19, aspartateAminotransferase: 22, totalProteins: 6.3, albumin: 3.6, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 22, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 20, aspartateAminotransferase: 26, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 31, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 15, aspartateAminotransferase: 21, totalProteins: 7.6, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 180, alamineAminotransferase: 18, aspartateAminotransferase: 58, totalProteins: 6.7, albumin: 3.7, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 12, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.2, alkalinePhosphatase: 719, alamineAminotransferase: 157, aspartateAminotransferase: 108, totalProteins: 7.2, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 554, alamineAminotransferase: 141, aspartateAminotransferase: 73, totalProteins: 7.5, albumin: 3.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 5.0, directBilirubin: 2.6, alkalinePhosphatase: 555, alamineAminotransferase: 284, aspartateAminotransferase: 190, totalProteins: 6.5, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 215, alamineAminotransferase: 440, aspartateAminotransferase: 850, totalProteins: 5.0, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 23, gender: 'Female', totalBilirubin: 2.3, directBilirubin: 0.8, alkalinePhosphatase: 509, alamineAminotransferase: 28, aspartateAminotransferase: 44, totalProteins: 6.9, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 4.9, directBilirubin: 2.7, alkalinePhosphatase: 190, alamineAminotransferase: 33, aspartateAminotransferase: 71, totalProteins: 7.1, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 15, aspartateAminotransferase: 30, totalProteins: 4.6, albumin: 2.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 260, alamineAminotransferase: 28, aspartateAminotransferase: 24, totalProteins: 5.2, albumin: 2.2, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 70, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.3, alkalinePhosphatase: 690, alamineAminotransferase: 93, aspartateAminotransferase: 40, totalProteins: 3.6, albumin: 2.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 862, alamineAminotransferase: 76, aspartateAminotransferase: 180, totalProteins: 6.3, albumin: 2.7, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 11, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 592, alamineAminotransferase: 26, aspartateAminotransferase: 29, totalProteins: 7.1, albumin: 4.2, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 4.2, directBilirubin: 2.3, alkalinePhosphatase: 450, alamineAminotransferase: 69, aspartateAminotransferase: 50, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 8.2, directBilirubin: 3.9, alkalinePhosphatase: 1350, alamineAminotransferase: 52, aspartateAminotransferase: 65, totalProteins: 6.7, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 10.9, directBilirubin: 5.1, alkalinePhosphatase: 1350, alamineAminotransferase: 48, aspartateAminotransferase: 57, totalProteins: 6.4, albumin: 2.3, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 163, alamineAminotransferase: 48, aspartateAminotransferase: 71, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 41, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.5, alkalinePhosphatase: 246, alamineAminotransferase: 34, aspartateAminotransferase: 42, totalProteins: 6.9, albumin: 3.4, albuminGlobulinRatio: 0.97, liverPatient: 1 },
    { age: 53, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.9, alkalinePhosphatase: 178, alamineAminotransferase: 44, aspartateAminotransferase: 59, totalProteins: 6.5, albumin: 3.9, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 32, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 240, alamineAminotransferase: 12, aspartateAminotransferase: 15, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 0.4, directBilirubin: 0.1, alkalinePhosphatase: 100, alamineAminotransferase: 59, aspartateAminotransferase: 126, totalProteins: 4.3, albumin: 2.5, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.6, alkalinePhosphatase: 166, alamineAminotransferase: 49, aspartateAminotransferase: 42, totalProteins: 5.6, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 170, alamineAminotransferase: 33, aspartateAminotransferase: 66, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 52, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 194, alamineAminotransferase: 10, aspartateAminotransferase: 12, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 73, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.7, alkalinePhosphatase: 1750, alamineAminotransferase: 102, aspartateAminotransferase: 141, totalProteins: 5.5, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 53, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 182, alamineAminotransferase: 20, aspartateAminotransferase: 33, totalProteins: 4.8, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 47, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 236, alamineAminotransferase: 10, aspartateAminotransferase: 13, totalProteins: 6.7, albumin: 2.9, albuminGlobulinRatio: 0.76, liverPatient: 0 },
    { age: 29, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 55, aspartateAminotransferase: 87, totalProteins: 7.5, albumin: 4.6, albuminGlobulinRatio: 1.58, liverPatient: 1 },
    { age: 41, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 201, alamineAminotransferase: 31, aspartateAminotransferase: 24, totalProteins: 7.6, albumin: 3.8, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 30, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 194, alamineAminotransferase: 32, aspartateAminotransferase: 36, totalProteins: 7.5, albumin: 3.6, albuminGlobulinRatio: 0.92, liverPatient: 0 },
    { age: 17, gender: 'Female', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 206, alamineAminotransferase: 28, aspartateAminotransferase: 21, totalProteins: 7.1, albumin: 4.5, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.7, alkalinePhosphatase: 157, alamineAminotransferase: 15, aspartateAminotransferase: 44, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 30, aspartateAminotransferase: 90, totalProteins: 3.8, albumin: 1.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 168, alamineAminotransferase: 25, aspartateAminotransferase: 18, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 49, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 23, aspartateAminotransferase: 20, totalProteins: 7.0, albumin: 4.3, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 2.3, directBilirubin: 1.1, alkalinePhosphatase: 292, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 4.1, albumin: 1.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 7.4, directBilirubin: 3.6, alkalinePhosphatase: 298, alamineAminotransferase: 52, aspartateAminotransferase: 102, totalProteins: 4.6, albumin: 1.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 35, aspartateAminotransferase: 81, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.06, liverPatient: 1 },
    { age: 61, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 163, alamineAminotransferase: 18, aspartateAminotransferase: 19, totalProteins: 6.3, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 54, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 181, alamineAminotransferase: 35, aspartateAminotransferase: 20, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 0.96, liverPatient: 1 },
    { age: 45, gender: 'nan', totalBilirubin: 23.3, directBilirubin: 12.8, alkalinePhosphatase: 1550, alamineAminotransferase: 425, aspartateAminotransferase: 511, totalProteins: 7.7, albumin: 3.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 142, alamineAminotransferase: 26, aspartateAminotransferase: 25, totalProteins: 6.0, albumin: 2.6, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 173, alamineAminotransferase: 26, aspartateAminotransferase: 27, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 7.9, directBilirubin: 4.3, alkalinePhosphatase: 282, alamineAminotransferase: 50, aspartateAminotransferase: 72, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 279, alamineAminotransferase: 20, aspartateAminotransferase: 25, totalProteins: 7.2, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 1100, alamineAminotransferase: 25, aspartateAminotransferase: 36, totalProteins: 7.1, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 224, alamineAminotransferase: 40, aspartateAminotransferase: 23, totalProteins: 7.1, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 159, alamineAminotransferase: 15, aspartateAminotransferase: 16, totalProteins: 7.0, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 21, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 186, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 189, alamineAminotransferase: 22, aspartateAminotransferase: 43, totalProteins: 7.4, albumin: 3.1, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 6.8, directBilirubin: 3.2, alkalinePhosphatase: 140, alamineAminotransferase: 37, aspartateAminotransferase: 19, totalProteins: 3.6, albumin: 0.9, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 686, alamineAminotransferase: 16, aspartateAminotransferase: 46, totalProteins: 5.7, albumin: 1.5, albuminGlobulinRatio: 0.35, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 215, alamineAminotransferase: 159, aspartateAminotransferase: 51, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 309, alamineAminotransferase: 55, aspartateAminotransferase: 23, totalProteins: 6.8, albumin: 4.1, albuminGlobulinRatio: 1.51, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 110, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 6.4, albumin: 2.5, albuminGlobulinRatio: 0.64, liverPatient: 1 },
    { age: 25, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 130, alamineAminotransferase: 23, aspartateAminotransferase: 42, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 164, alamineAminotransferase: 21, aspartateAminotransferase: 53, totalProteins: 4.5, albumin: 1.4, albuminGlobulinRatio: 0.45, liverPatient: 0 },
    { age: 45, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 270, alamineAminotransferase: 23, aspartateAminotransferase: 42, totalProteins: 5.1, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 28, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 137, alamineAminotransferase: 22, aspartateAminotransferase: 16, totalProteins: 4.9, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 28, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 90, alamineAminotransferase: 18, aspartateAminotransferase: 108, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 66, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 30, aspartateAminotransferase: 54, totalProteins: 5.3, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 22, aspartateAminotransferase: 32, totalProteins: 4.4, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 167, alamineAminotransferase: 13, aspartateAminotransferase: 56, totalProteins: 7.1, albumin: 4.1, albuminGlobulinRatio: 1.36, liverPatient: 1 },
    { age: 49, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 185, alamineAminotransferase: 17, aspartateAminotransferase: 26, totalProteins: 6.6, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 197, alamineAminotransferase: 64, aspartateAminotransferase: 33, totalProteins: 5.8, albumin: 2.4, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 154, alamineAminotransferase: 38, aspartateAminotransferase: 21, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.1, alkalinePhosphatase: 226, alamineAminotransferase: 33, aspartateAminotransferase: 135, totalProteins: 6.0, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 310, alamineAminotransferase: 119, aspartateAminotransferase: 42, totalProteins: 7.9, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 15, aspartateAminotransferase: 25, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 220, alamineAminotransferase: 24, aspartateAminotransferase: 32, totalProteins: 5.1, albumin: 2.4, albuminGlobulinRatio: 0.88, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 7.1, directBilirubin: 3.7, alkalinePhosphatase: 196, alamineAminotransferase: 622, aspartateAminotransferase: 497, totalProteins: 6.9, albumin: 3.6, albuminGlobulinRatio: 1.09, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 3.4, directBilirubin: 1.6, alkalinePhosphatase: 186, alamineAminotransferase: 779, aspartateAminotransferase: 844, totalProteins: 7.3, albumin: 3.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 7, gender: 'Male', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 352, alamineAminotransferase: 28, aspartateAminotransferase: 51, totalProteins: 7.9, albumin: 4.2, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 2.3, directBilirubin: 1.3, alkalinePhosphatase: 282, alamineAminotransferase: 132, aspartateAminotransferase: 368, totalProteins: 7.3, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.4, alkalinePhosphatase: 92, alamineAminotransferase: 91, aspartateAminotransferase: 188, totalProteins: 7.2, albumin: 3.8, albuminGlobulinRatio: 1.11, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 46, aspartateAminotransferase: 57, totalProteins: 7.8, albumin: 4.3, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 62, gender: 'Male', totalBilirubin: 5.0, directBilirubin: 2.1, alkalinePhosphatase: 103, alamineAminotransferase: 18, aspartateAminotransferase: 40, totalProteins: 5.0, albumin: 2.1, albuminGlobulinRatio: 1.72, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 6.7, directBilirubin: 3.2, alkalinePhosphatase: 850, alamineAminotransferase: 154, aspartateAminotransferase: 248, totalProteins: 6.2, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 195, alamineAminotransferase: 18, aspartateAminotransferase: 15, totalProteins: 6.7, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 276, alamineAminotransferase: 102, aspartateAminotransferase: 190, totalProteins: 6.0, albumin: 2.9, albuminGlobulinRatio: 0.93, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 171, alamineAminotransferase: 31, aspartateAminotransferase: 26, totalProteins: 7.0, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 146, alamineAminotransferase: 17, aspartateAminotransferase: 29, totalProteins: 5.9, albumin: 3.2, albuminGlobulinRatio: 1.18, liverPatient: 0 },
    { age: 53, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 193, alamineAminotransferase: 96, aspartateAminotransferase: 57, totalProteins: 6.7, albumin: 3.6, albuminGlobulinRatio: 1.16, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 180, alamineAminotransferase: 56, aspartateAminotransferase: 111, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.85, liverPatient: 0 },
    { age: 35, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 805, alamineAminotransferase: 133, aspartateAminotransferase: 103, totalProteins: 7.9, albumin: 3.3, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 265, alamineAminotransferase: 30, aspartateAminotransferase: 28, totalProteins: 5.2, albumin: 1.8, albuminGlobulinRatio: 0.52, liverPatient: 0 },
    { age: 25, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 196, aspartateAminotransferase: 401, totalProteins: 6.5, albumin: 3.9, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 31, aspartateAminotransferase: 29, totalProteins: 6.1, albumin: 3.0, albuminGlobulinRatio: 0.96, liverPatient: 0 },
    { age: 24, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.2, alkalinePhosphatase: 189, alamineAminotransferase: 52, aspartateAminotransferase: 31, totalProteins: 8.0, albumin: 4.8, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 67, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.1, alkalinePhosphatase: 198, alamineAminotransferase: 42, aspartateAminotransferase: 39, totalProteins: 7.2, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 68, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.5, alkalinePhosphatase: 151, alamineAminotransferase: 18, aspartateAminotransferase: 22, totalProteins: 6.5, albumin: 4.0, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 3.6, directBilirubin: 1.6, alkalinePhosphatase: 349, alamineAminotransferase: 40, aspartateAminotransferase: 70, totalProteins: 7.2, albumin: 2.9, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.2, alkalinePhosphatase: 365, alamineAminotransferase: 62, aspartateAminotransferase: 55, totalProteins: 6.0, albumin: 2.4, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 2.8, directBilirubin: 1.5, alkalinePhosphatase: 305, alamineAminotransferase: 28, aspartateAminotransferase: 76, totalProteins: 5.9, albumin: 2.5, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 127, alamineAminotransferase: 29, aspartateAminotransferase: 30, totalProteins: 4.9, albumin: 2.7, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 53, gender: 'Male', totalBilirubin: 19.8, directBilirubin: 10.4, alkalinePhosphatase: 238, alamineAminotransferase: 39, aspartateAminotransferase: 221, totalProteins: 8.1, albumin: 2.5, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 30.5, directBilirubin: 17.1, alkalinePhosphatase: 218, alamineAminotransferase: 39, aspartateAminotransferase: 79, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 32.6, directBilirubin: 14.1, alkalinePhosphatase: 219, alamineAminotransferase: 95, aspartateAminotransferase: 235, totalProteins: 5.8, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 17.7, directBilirubin: 8.8, alkalinePhosphatase: 239, alamineAminotransferase: 43, aspartateAminotransferase: 185, totalProteins: 5.6, albumin: 2.4, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 194, alamineAminotransferase: 190, aspartateAminotransferase: 73, totalProteins: 7.5, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 18.4, directBilirubin: 8.5, alkalinePhosphatase: 450, alamineAminotransferase: 119, aspartateAminotransferase: 230, totalProteins: 7.5, albumin: 3.3, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 20.0, directBilirubin: 10.0, alkalinePhosphatase: 254, alamineAminotransferase: 140, aspartateAminotransferase: 540, totalProteins: 5.4, albumin: 3.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 37, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 31, aspartateAminotransferase: 36, totalProteins: 9.2, albumin: 4.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.6, alkalinePhosphatase: 320, alamineAminotransferase: 37, aspartateAminotransferase: 48, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 195, alamineAminotransferase: 22, aspartateAminotransferase: 28, totalProteins: 5.8, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 69, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 32, aspartateAminotransferase: 24, totalProteins: 6.9, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 230, alamineAminotransferase: 48, aspartateAminotransferase: 58, totalProteins: 8.4, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 2.1, alkalinePhosphatase: 189, alamineAminotransferase: 65, aspartateAminotransferase: 181, totalProteins: 6.9, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 168, alamineAminotransferase: 16, aspartateAminotransferase: 24, totalProteins: 6.7, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 50, aspartateAminotransferase: 28, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.4, alkalinePhosphatase: 210, alamineAminotransferase: 74, aspartateAminotransferase: 68, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 26.3, directBilirubin: 12.1, alkalinePhosphatase: 108, alamineAminotransferase: 168, aspartateAminotransferase: 630, totalProteins: 9.2, albumin: 2.0, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.9, alkalinePhosphatase: 224, alamineAminotransferase: 69, aspartateAminotransferase: 155, totalProteins: 8.6, albumin: 4.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 4.4, directBilirubin: 2.9, alkalinePhosphatase: 230, alamineAminotransferase: 14, aspartateAminotransferase: 25, totalProteins: 7.1, albumin: 2.1, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 46, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 24, aspartateAminotransferase: 15, totalProteins: 7.9, albumin: 3.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 137, alamineAminotransferase: 15, aspartateAminotransferase: 16, totalProteins: 4.8, albumin: 2.6, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 29, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 156, alamineAminotransferase: 12, aspartateAminotransferase: 15, totalProteins: 6.8, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 53, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 210, alamineAminotransferase: 35, aspartateAminotransferase: 32, totalProteins: 8.0, albumin: 3.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 9.4, directBilirubin: 5.2, alkalinePhosphatase: 268, alamineAminotransferase: 21, aspartateAminotransferase: 63, totalProteins: 6.4, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 3.5, directBilirubin: 1.6, alkalinePhosphatase: 298, alamineAminotransferase: 68, aspartateAminotransferase: 200, totalProteins: 7.1, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 315, alamineAminotransferase: 12, aspartateAminotransferase: 38, totalProteins: 6.3, albumin: 2.1, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 3.3, directBilirubin: 1.5, alkalinePhosphatase: 214, alamineAminotransferase: 54, aspartateAminotransferase: 152, totalProteins: 5.1, albumin: 1.8, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 138, alamineAminotransferase: 14, aspartateAminotransferase: 21, totalProteins: 7.0, albumin: 3.8, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 30.8, directBilirubin: 18.3, alkalinePhosphatase: 285, alamineAminotransferase: 110, aspartateAminotransferase: 186, totalProteins: 7.9, albumin: 2.7, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 12, aspartateAminotransferase: 17, totalProteins: 8.2, albumin: 3.2, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 46, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.4, alkalinePhosphatase: 298, alamineAminotransferase: 509, aspartateAminotransferase: 623, totalProteins: 3.6, albumin: 1.0, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.8, alkalinePhosphatase: 230, alamineAminotransferase: 88, aspartateAminotransferase: 74, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 19.6, directBilirubin: 9.5, alkalinePhosphatase: 466, alamineAminotransferase: 46, aspartateAminotransferase: 52, totalProteins: 6.1, albumin: 2.0, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 15.8, directBilirubin: 7.2, alkalinePhosphatase: 227, alamineAminotransferase: 67, aspartateAminotransferase: 220, totalProteins: 6.9, albumin: 2.6, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 10, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 395, alamineAminotransferase: 25, aspartateAminotransferase: 75, totalProteins: 7.6, albumin: 3.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 97, alamineAminotransferase: 85, aspartateAminotransferase: 78, totalProteins: 6.4, albumin: 2.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 65, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 406, alamineAminotransferase: 24, aspartateAminotransferase: 45, totalProteins: 7.2, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 114, alamineAminotransferase: 21, aspartateAminotransferase: 23, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 29, aspartateAminotransferase: 19, totalProteins: 6.6, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 62, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 173, alamineAminotransferase: 46, aspartateAminotransferase: 47, totalProteins: 7.3, albumin: 4.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.6, alkalinePhosphatase: 204, alamineAminotransferase: 23, aspartateAminotransferase: 27, totalProteins: 7.6, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 5.5, directBilirubin: 3.2, alkalinePhosphatase: 350, alamineAminotransferase: 67, aspartateAminotransferase: 42, totalProteins: 7.0, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 153, alamineAminotransferase: 41, aspartateAminotransferase: 42, totalProteins: 4.5, albumin: 2.2, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 20.2, directBilirubin: 11.7, alkalinePhosphatase: 188, alamineAminotransferase: 47, aspartateAminotransferase: 32, totalProteins: 5.4, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 27.7, directBilirubin: 10.8, alkalinePhosphatase: 380, alamineAminotransferase: 39, aspartateAminotransferase: 348, totalProteins: 7.1, albumin: 2.3, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 11.1, directBilirubin: 6.1, alkalinePhosphatase: 214, alamineAminotransferase: 60, aspartateAminotransferase: 186, totalProteins: 6.9, albumin: 2.8, albuminGlobulinRatio: 2.8, liverPatient: 1 },
    { age: 40, gender: 'Female', totalBilirubin: 2.1, directBilirubin: 1.0, alkalinePhosphatase: 768, alamineAminotransferase: 74, aspartateAminotransferase: 141, totalProteins: 7.8, albumin: 4.9, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 3.3, directBilirubin: 1.5, alkalinePhosphatase: 172, alamineAminotransferase: 25, aspartateAminotransferase: 41, totalProteins: 5.6, albumin: 2.4, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 29, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 160, alamineAminotransferase: 20, aspartateAminotransferase: 22, totalProteins: 6.2, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 196, alamineAminotransferase: 29, aspartateAminotransferase: 30, totalProteins: 5.8, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 10.2, directBilirubin: 4.2, alkalinePhosphatase: 232, alamineAminotransferase: 58, aspartateAminotransferase: 140, totalProteins: 7.0, albumin: 2.7, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 73, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.9, alkalinePhosphatase: 220, alamineAminotransferase: 20, aspartateAminotransferase: 43, totalProteins: 6.5, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 139, aspartateAminotransferase: 87, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 180, alamineAminotransferase: 25, aspartateAminotransferase: 27, totalProteins: 6.1, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.2, alkalinePhosphatase: 189, alamineAminotransferase: 80, aspartateAminotransferase: 125, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 4.0, directBilirubin: 2.5, alkalinePhosphatase: 275, alamineAminotransferase: 382, aspartateAminotransferase: 330, totalProteins: 7.5, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 42.8, directBilirubin: 19.7, alkalinePhosphatase: 390, alamineAminotransferase: 75, aspartateAminotransferase: 138, totalProteins: 7.5, albumin: 2.6, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 15.2, directBilirubin: 7.7, alkalinePhosphatase: 356, alamineAminotransferase: 321, aspartateAminotransferase: 562, totalProteins: 6.5, albumin: 2.2, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 16.6, directBilirubin: 7.6, alkalinePhosphatase: 315, alamineAminotransferase: 233, aspartateAminotransferase: 384, totalProteins: 6.9, albumin: 2.0, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 17.3, directBilirubin: 8.5, alkalinePhosphatase: 388, alamineAminotransferase: 173, aspartateAminotransferase: 367, totalProteins: 7.8, albumin: 2.6, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 64, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.5, alkalinePhosphatase: 298, alamineAminotransferase: 31, aspartateAminotransferase: 83, totalProteins: 7.2, albumin: 2.6, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 165, alamineAminotransferase: 22, aspartateAminotransferase: 34, totalProteins: 5.9, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 43, gender: 'Male', totalBilirubin: 22.5, directBilirubin: 11.8, alkalinePhosphatase: 143, alamineAminotransferase: 22, aspartateAminotransferase: 143, totalProteins: 6.6, albumin: 2.1, albuminGlobulinRatio: 0.46, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 191, alamineAminotransferase: 22, aspartateAminotransferase: 31, totalProteins: 7.8, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 52, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.4, alkalinePhosphatase: 251, alamineAminotransferase: 20, aspartateAminotransferase: 40, totalProteins: 6.0, albumin: 1.7, albuminGlobulinRatio: 0.39, liverPatient: 1 },
    { age: 20, gender: 'Female', totalBilirubin: 16.7, directBilirubin: 8.4, alkalinePhosphatase: 200, alamineAminotransferase: 91, aspartateAminotransferase: 101, totalProteins: 6.9, albumin: 3.5, albuminGlobulinRatio: 1.02, liverPatient: 1 },
    { age: 16, gender: 'Male', totalBilirubin: 7.7, directBilirubin: 4.1, alkalinePhosphatase: 268, alamineAminotransferase: 213, aspartateAminotransferase: 168, totalProteins: 7.1, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 16, gender: 'Male', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 236, alamineAminotransferase: 131, aspartateAminotransferase: 90, totalProteins: 5.4, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 90, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 215, alamineAminotransferase: 46, aspartateAminotransferase: 134, totalProteins: 6.9, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 15.6, directBilirubin: 9.5, alkalinePhosphatase: 134, alamineAminotransferase: 54, aspartateAminotransferase: 125, totalProteins: 5.6, albumin: 4.0, albuminGlobulinRatio: 2.5, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 3.7, directBilirubin: 1.6, alkalinePhosphatase: 612, alamineAminotransferase: 50, aspartateAminotransferase: 88, totalProteins: 6.2, albumin: 1.9, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 12.1, directBilirubin: 6.0, alkalinePhosphatase: 515, alamineAminotransferase: 48, aspartateAminotransferase: 92, totalProteins: 6.6, albumin: 2.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 25.0, directBilirubin: 13.7, alkalinePhosphatase: 560, alamineAminotransferase: 41, aspartateAminotransferase: 88, totalProteins: 7.9, albumin: 2.5, albuminGlobulinRatio: 2.5, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 15.0, directBilirubin: 8.2, alkalinePhosphatase: 289, alamineAminotransferase: 58, aspartateAminotransferase: 80, totalProteins: 5.3, albumin: 2.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 32, gender: 'nan', totalBilirubin: 12.7, directBilirubin: 8.4, alkalinePhosphatase: 190, alamineAminotransferase: 28, aspartateAminotransferase: 47, totalProteins: 5.4, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 500, alamineAminotransferase: 20, aspartateAminotransferase: 34, totalProteins: 5.9, albumin: 1.6, albuminGlobulinRatio: 0.37, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 98, alamineAminotransferase: 35, aspartateAminotransferase: 31, totalProteins: 6.0, albumin: 3.2, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 245, alamineAminotransferase: 48, aspartateAminotransferase: 49, totalProteins: 6.4, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 31, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.5, alkalinePhosphatase: 184, alamineAminotransferase: 29, aspartateAminotransferase: 32, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 216, alamineAminotransferase: 21, aspartateAminotransferase: 24, totalProteins: 7.3, albumin: 4.4, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 37, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 187, alamineAminotransferase: 16, aspartateAminotransferase: 18, totalProteins: 6.8, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 47, gender: 'Male', totalBilirubin: 10.9, directBilirubin: 5.5, alkalinePhosphatase: 699, alamineAminotransferase: 64, aspartateAminotransferase: 100, totalProteins: 7.5, albumin: 3.2, albuminGlobulinRatio: 0.74, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.4, alkalinePhosphatase: 182, alamineAminotransferase: 14, aspartateAminotransferase: 20, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 2.0, alkalinePhosphatase: 195, alamineAminotransferase: 27, aspartateAminotransferase: 59, totalProteins: 7.3, albumin: 2.4, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.7, alkalinePhosphatase: 208, alamineAminotransferase: 19, aspartateAminotransferase: 14, totalProteins: 7.6, albumin: 4.4, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 68, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 202, alamineAminotransferase: 14, aspartateAminotransferase: 11, totalProteins: 6.7, albumin: 3.6, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 53, aspartateAminotransferase: 58, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 61, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 210, alamineAminotransferase: 51, aspartateAminotransferase: 59, totalProteins: 5.9, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 61, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 260, alamineAminotransferase: 31, aspartateAminotransferase: 56, totalProteins: 7.4, albumin: 3.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 61, aspartateAminotransferase: 58, totalProteins: 7.0, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.4, alkalinePhosphatase: 214, alamineAminotransferase: 22, aspartateAminotransferase: 30, totalProteins: 8.1, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 183, alamineAminotransferase: 91, aspartateAminotransferase: 53, totalProteins: 5.5, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 22, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 342, alamineAminotransferase: 168, aspartateAminotransferase: 441, totalProteins: 7.6, albumin: 4.4, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 35, gender: 'Female', totalBilirubin: 1.6, directBilirubin: 0.5, alkalinePhosphatase: 165, alamineAminotransferase: 15, aspartateAminotransferase: 23, totalProteins: 7.3, albumin: 3.5, albuminGlobulinRatio: 0.92, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 293, alamineAminotransferase: 232, aspartateAminotransferase: 245, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 610, alamineAminotransferase: 17, aspartateAminotransferase: 28, totalProteins: 7.3, albumin: 2.6, albuminGlobulinRatio: 0.55, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 482, alamineAminotransferase: 22, aspartateAminotransferase: 34, totalProteins: 7.0, albumin: 2.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 29, gender: 'Female', totalBilirubin: 6.8, directBilirubin: 3.0, alkalinePhosphatase: 542, alamineAminotransferase: 116, aspartateAminotransferase: 66, totalProteins: 6.4, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 1.9, directBilirubin: 1.0, alkalinePhosphatase: 231, alamineAminotransferase: 16, aspartateAminotransferase: 55, totalProteins: 4.3, albumin: 1.6, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 194, alamineAminotransferase: 52, aspartateAminotransferase: 45, totalProteins: 6.0, albumin: 3.9, albuminGlobulinRatio: 1.85, liverPatient: 0 },
    { age: 54, gender: 'Male', totalBilirubin: 4.1, directBilirubin: 2.0, alkalinePhosphatase: 289, alamineAminotransferase: 875, aspartateAminotransferase: 731, totalProteins: 5.0, albumin: 2.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 4.1, directBilirubin: 2.0, alkalinePhosphatase: 289, alamineAminotransferase: 875, aspartateAminotransferase: 731, totalProteins: 5.0, albumin: 2.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 6.2, directBilirubin: 3.0, alkalinePhosphatase: 240, alamineAminotransferase: 1680, aspartateAminotransferase: 850, totalProteins: 7.2, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 128, alamineAminotransferase: 20, aspartateAminotransferase: 30, totalProteins: 3.9, albumin: 1.9, albuminGlobulinRatio: 0.95, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 13, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 3.2, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 4.0, directBilirubin: 1.9, alkalinePhosphatase: 190, alamineAminotransferase: 45, aspartateAminotransferase: 111, totalProteins: 5.2, albumin: 1.5, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 156, alamineAminotransferase: 35, aspartateAminotransferase: 44, totalProteins: 4.9, albumin: 2.9, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 187, alamineAminotransferase: 19, aspartateAminotransferase: 23, totalProteins: 5.2, albumin: 2.9, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 35, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 410, alamineAminotransferase: 59, aspartateAminotransferase: 57, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 38, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 410, alamineAminotransferase: 59, aspartateAminotransferase: 57, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 482, alamineAminotransferase: 102, aspartateAminotransferase: 80, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 145, alamineAminotransferase: 18, aspartateAminotransferase: 36, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.18, liverPatient: 0 },
    { age: 44, gender: 'Male', totalBilirubin: 14.2, directBilirubin: 7.8, alkalinePhosphatase: 374, alamineAminotransferase: 38, aspartateAminotransferase: 77, totalProteins: 4.3, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 263, alamineAminotransferase: 38, aspartateAminotransferase: 66, totalProteins: 5.8, albumin: 2.2, albuminGlobulinRatio: 0.61, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 275, alamineAminotransferase: 123, aspartateAminotransferase: 73, totalProteins: 6.2, albumin: 3.3, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 168, alamineAminotransferase: 33, aspartateAminotransferase: 50, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 160, alamineAminotransferase: 42, aspartateAminotransferase: 110, totalProteins: 4.9, albumin: 2.6, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 18, gender: 'Male', totalBilirubin: 6.8, directBilirubin: 3.2, alkalinePhosphatase: 630, alamineAminotransferase: 25, aspartateAminotransferase: 47, totalProteins: 6.1, albumin: 2.3, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 38, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 415, alamineAminotransferase: 407, aspartateAminotransferase: 576, totalProteins: 6.4, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 208, alamineAminotransferase: 17, aspartateAminotransferase: 15, totalProteins: 7.0, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 4, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.6, alkalinePhosphatase: 275, alamineAminotransferase: 48, aspartateAminotransferase: 178, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 62, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 1.8, alkalinePhosphatase: 150, alamineAminotransferase: 36, aspartateAminotransferase: 27, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.34, liverPatient: 1 },
    { age: 43, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 230, alamineAminotransferase: 1630, aspartateAminotransferase: 960, totalProteins: 4.9, albumin: 2.8, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 176, alamineAminotransferase: 39, aspartateAminotransferase: 28, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 18.4, directBilirubin: 8.8, alkalinePhosphatase: 206, alamineAminotransferase: 64, aspartateAminotransferase: 178, totalProteins: 6.2, albumin: 1.8, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 170, alamineAminotransferase: 21, aspartateAminotransferase: 14, totalProteins: 5.7, albumin: 2.5, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 4, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 161, alamineAminotransferase: 15, aspartateAminotransferase: 19, totalProteins: 6.6, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 21, gender: 'Male', totalBilirubin: 3.1, directBilirubin: 1.6, alkalinePhosphatase: 253, alamineAminotransferase: 80, aspartateAminotransferase: 406, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 198, alamineAminotransferase: 86, aspartateAminotransferase: 150, totalProteins: 6.3, albumin: 3.5, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.5, alkalinePhosphatase: 272, alamineAminotransferase: 31, aspartateAminotransferase: 61, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.5, alkalinePhosphatase: 272, alamineAminotransferase: 31, aspartateAminotransferase: 61, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 26, aspartateAminotransferase: 23, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 175, alamineAminotransferase: 24, aspartateAminotransferase: 54, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 367, alamineAminotransferase: 42, aspartateAminotransferase: 18, totalProteins: 5.2, albumin: 2.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 145, alamineAminotransferase: 20, aspartateAminotransferase: 24, totalProteins: 5.5, albumin: 3.2, albuminGlobulinRatio: 1.39, liverPatient: 0 },
    { age: 58, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 21, aspartateAminotransferase: 16, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 158, alamineAminotransferase: 37, aspartateAminotransferase: 43, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 158, alamineAminotransferase: 37, aspartateAminotransferase: 43, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 35, aspartateAminotransferase: 97, totalProteins: 5.1, albumin: 2.1, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 259, alamineAminotransferase: 40, aspartateAminotransferase: 86, totalProteins: 6.5, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 470, alamineAminotransferase: 62, aspartateAminotransferase: 88, totalProteins: 5.6, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 34, gender: 'Female', totalBilirubin: 2.2, directBilirubin: 1.2, alkalinePhosphatase: 195, alamineAminotransferase: 55, aspartateAminotransferase: 95, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 43, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 215, alamineAminotransferase: 53, aspartateAminotransferase: 58, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 239, alamineAminotransferase: 27, aspartateAminotransferase: 26, totalProteins: 6.3, albumin: 3.7, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 47, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 24, aspartateAminotransferase: 17, totalProteins: 6.3, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 45, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 186, alamineAminotransferase: 166, aspartateAminotransferase: 397, totalProteins: 5.5, albumin: 3.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 20, aspartateAminotransferase: 29, totalProteins: 4.4, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 27, aspartateAminotransferase: 24, totalProteins: 4.4, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 16, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 171, alamineAminotransferase: 22, aspartateAminotransferase: 16, totalProteins: 6.6, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 145, alamineAminotransferase: 20, aspartateAminotransferase: 22, totalProteins: 5.8, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 34, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 162, alamineAminotransferase: 52, aspartateAminotransferase: 41, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 74, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 518, alamineAminotransferase: 189, aspartateAminotransferase: 17, totalProteins: 5.3, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 1620, alamineAminotransferase: 95, aspartateAminotransferase: 127, totalProteins: 4.6, albumin: 2.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 146, alamineAminotransferase: 12, aspartateAminotransferase: 24, totalProteins: 6.2, albumin: 3.8, albuminGlobulinRatio: 1.58, liverPatient: 0 },
    { age: 66, gender: 'Female', totalBilirubin: 2.8, directBilirubin: 1.3, alkalinePhosphatase: 670, alamineAminotransferase: 48, aspartateAminotransferase: 79, totalProteins: 4.7, albumin: 1.6, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 915, alamineAminotransferase: 60, aspartateAminotransferase: 142, totalProteins: 4.7, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 51, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 75, alamineAminotransferase: 25, aspartateAminotransferase: 26, totalProteins: 5.1, albumin: 2.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 148, alamineAminotransferase: 14, aspartateAminotransferase: 12, totalProteins: 5.4, albumin: 2.8, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.0, alkalinePhosphatase: 258, alamineAminotransferase: 194, aspartateAminotransferase: 152, totalProteins: 5.4, albumin: 3.0, albuminGlobulinRatio: 1.25, liverPatient: 1 },
    { age: 46, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 237, alamineAminotransferase: 45, aspartateAminotransferase: 31, totalProteins: 7.5, albumin: 4.3, albuminGlobulinRatio: 1.34, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.5, alkalinePhosphatase: 269, alamineAminotransferase: 58, aspartateAminotransferase: 45, totalProteins: 6.7, albumin: 3.9, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 320, alamineAminotransferase: 28, aspartateAminotransferase: 56, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 30, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 298, alamineAminotransferase: 33, aspartateAminotransferase: 59, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 538, alamineAminotransferase: 33, aspartateAminotransferase: 34, totalProteins: 7.5, albumin: 3.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 4.0, directBilirubin: 1.9, alkalinePhosphatase: 238, alamineAminotransferase: 119, aspartateAminotransferase: 350, totalProteins: 7.1, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 78, gender: 'Male', totalBilirubin: 5.7, directBilirubin: 2.8, alkalinePhosphatase: 214, alamineAminotransferase: 412, aspartateAminotransferase: 850, totalProteins: 7.3, albumin: 3.2, albuminGlobulinRatio: 0.78, liverPatient: 1 },
    { age: 52, gender: 'Female', totalBilirubin: 6.8, directBilirubin: 3.2, alkalinePhosphatase: 308, alamineAminotransferase: 404, aspartateAminotransferase: 794, totalProteins: 6.8, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 8.6, directBilirubin: 4.0, alkalinePhosphatase: 298, alamineAminotransferase: 412, aspartateAminotransferase: 850, totalProteins: 7.4, albumin: 3.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 5.8, directBilirubin: 2.7, alkalinePhosphatase: 204, alamineAminotransferase: 220, aspartateAminotransferase: 400, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 5.2, directBilirubin: 2.4, alkalinePhosphatase: 168, alamineAminotransferase: 126, aspartateAminotransferase: 202, totalProteins: 6.8, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 4.4, albumin: 2.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 3.8, directBilirubin: 1.5, alkalinePhosphatase: 298, alamineAminotransferase: 102, aspartateAminotransferase: 630, totalProteins: 7.1, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 77, gender: 'Male', totalBilirubin: 6.6, directBilirubin: 3.0, alkalinePhosphatase: 215, alamineAminotransferase: 190, aspartateAminotransferase: 950, totalProteins: 4.0, albumin: 1.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 265, alamineAminotransferase: 97, aspartateAminotransferase: 161, totalProteins: 5.9, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 14, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 312, alamineAminotransferase: 308, aspartateAminotransferase: 405, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 161, alamineAminotransferase: 27, aspartateAminotransferase: 28, totalProteins: 3.7, albumin: 1.6, albuminGlobulinRatio: 0.76, liverPatient: 0 },
    { age: 20, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 243, alamineAminotransferase: 21, aspartateAminotransferase: 23, totalProteins: 5.3, albumin: 2.3, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 224, alamineAminotransferase: 36, aspartateAminotransferase: 45, totalProteins: 6.9, albumin: 4.2, albuminGlobulinRatio: 1.55, liverPatient: 1 },
    { age: 12, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 225, alamineAminotransferase: 14, aspartateAminotransferase: 23, totalProteins: 6.1, albumin: 3.3, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 170, alamineAminotransferase: 21, aspartateAminotransferase: 28, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 5.3, directBilirubin: 2.3, alkalinePhosphatase: 145, alamineAminotransferase: 32, aspartateAminotransferase: 92, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 36, gender: 'Female', totalBilirubin: 5.3, directBilirubin: 2.3, alkalinePhosphatase: 145, alamineAminotransferase: 32, aspartateAminotransferase: 92, totalProteins: 5.1, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 6.0, albumin: 2.2, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 43, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 6.0, albumin: 2.2, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.1, alkalinePhosphatase: 486, alamineAminotransferase: 25, aspartateAminotransferase: 34, totalProteins: 5.9, albumin: 2.8, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 11, aspartateAminotransferase: 10, totalProteins: 5.5, albumin: 2.3, albuminGlobulinRatio: 0.71, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 3.2, directBilirubin: 1.6, alkalinePhosphatase: 257, alamineAminotransferase: 33, aspartateAminotransferase: 116, totalProteins: 5.7, albumin: 2.2, albuminGlobulinRatio: 0.62, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 179, alamineAminotransferase: 63, aspartateAminotransferase: 39, totalProteins: 6.1, albumin: 3.3, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 36, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 272, alamineAminotransferase: 24, aspartateAminotransferase: 98, totalProteins: 5.0, albumin: 2.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 13, gender: 'Female', totalBilirubin: 5.8, directBilirubin: 3.0, alkalinePhosphatase: 661, alamineAminotransferase: 181, aspartateAminotransferase: 285, totalProteins: 5.7, albumin: 2.3, albuminGlobulinRatio: 0.67, liverPatient: 0 },
    { age: 13, gender: 'Female', totalBilirubin: 7.3, directBilirubin: 3.6, alkalinePhosphatase: 1580, alamineAminotransferase: 88, aspartateAminotransferase: 64, totalProteins: 5.6, albumin: 2.3, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 75, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 1630, alamineAminotransferase: 74, aspartateAminotransferase: 149, totalProteins: 5.3, albumin: 2.0, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 12.7, directBilirubin: 6.2, alkalinePhosphatase: 194, alamineAminotransferase: 2000, aspartateAminotransferase: 2946, totalProteins: 5.7, albumin: 3.3, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 15.9, directBilirubin: 7.0, alkalinePhosphatase: 280, alamineAminotransferase: 1350, aspartateAminotransferase: 1600, totalProteins: 5.6, albumin: 2.8, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 64, gender: 'Male', totalBilirubin: 18.0, directBilirubin: 8.2, alkalinePhosphatase: 298, alamineAminotransferase: 1250, aspartateAminotransferase: 1050, totalProteins: 5.4, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 23.0, directBilirubin: 11.3, alkalinePhosphatase: 300, alamineAminotransferase: 482, aspartateAminotransferase: 275, totalProteins: 7.1, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 36, gender: 'Female', totalBilirubin: 22.7, directBilirubin: 10.2, alkalinePhosphatase: 290, alamineAminotransferase: 322, aspartateAminotransferase: 113, totalProteins: 6.6, albumin: 2.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 188, alamineAminotransferase: 60, aspartateAminotransferase: 84, totalProteins: 5.9, albumin: 3.5, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 70, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 178, alamineAminotransferase: 17, aspartateAminotransferase: 18, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 177, alamineAminotransferase: 36, aspartateAminotransferase: 29, totalProteins: 6.9, albumin: 4.1, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.5, alkalinePhosphatase: 201, alamineAminotransferase: 45, aspartateAminotransferase: 25, totalProteins: 3.9, albumin: 1.7, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 5.8, directBilirubin: 2.5, alkalinePhosphatase: 802, alamineAminotransferase: 133, aspartateAminotransferase: 88, totalProteins: 6.0, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 3.0, directBilirubin: 1.4, alkalinePhosphatase: 248, alamineAminotransferase: 46, aspartateAminotransferase: 40, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 1896, alamineAminotransferase: 61, aspartateAminotransferase: 83, totalProteins: 8.0, albumin: 3.9, albuminGlobulinRatio: 0.95, liverPatient: 1 },
    { age: 49, gender: 'Female', totalBilirubin: 2.8, directBilirubin: 1.7, alkalinePhosphatase: 263, alamineAminotransferase: 57, aspartateAminotransferase: 65, totalProteins: 5.1, albumin: 2.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 237, alamineAminotransferase: 18, aspartateAminotransferase: 28, totalProteins: 5.8, albumin: 2.5, albuminGlobulinRatio: 0.75, liverPatient: 0 },
    { age: 48, gender: 'nan', totalBilirubin: 0.9, directBilirubin: 0.4, alkalinePhosphatase: 238, alamineAminotransferase: 17, aspartateAminotransferase: 14, totalProteins: 6.6, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.8, directBilirubin: 0.7, alkalinePhosphatase: 178, alamineAminotransferase: 35, aspartateAminotransferase: 36, totalProteins: 6.8, albumin: 3.6, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 19, gender: 'Male', totalBilirubin: 11.3, directBilirubin: 5.6, alkalinePhosphatase: 1110, alamineAminotransferase: 1250, aspartateAminotransferase: 4929, totalProteins: 7.0, albumin: 2.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 4.7, directBilirubin: 2.2, alkalinePhosphatase: 310, alamineAminotransferase: 62, aspartateAminotransferase: 90, totalProteins: 6.4, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 72, aspartateAminotransferase: 140, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 37, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 282, alamineAminotransferase: 72, aspartateAminotransferase: 140, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 69, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 380, alamineAminotransferase: 25, aspartateAminotransferase: 66, totalProteins: 6.1, albumin: 3.7, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 65, gender: 'Female', totalBilirubin: 4.2, directBilirubin: 2.1, alkalinePhosphatase: 159, alamineAminotransferase: 15, aspartateAminotransferase: 30, totalProteins: 7.1, albumin: 2.2, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.4, alkalinePhosphatase: 332, alamineAminotransferase: 84, aspartateAminotransferase: 139, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 1.6, directBilirubin: 0.4, alkalinePhosphatase: 332, alamineAminotransferase: 84, aspartateAminotransferase: 139, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 21, gender: 'Male', totalBilirubin: 3.5, directBilirubin: 1.5, alkalinePhosphatase: 189, alamineAminotransferase: 63, aspartateAminotransferase: 87, totalProteins: 5.6, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 201, alamineAminotransferase: 18, aspartateAminotransferase: 22, totalProteins: 5.4, albumin: 2.9, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 16, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 168, alamineAminotransferase: 21, aspartateAminotransferase: 38, totalProteins: 5.5, albumin: 1.8, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 392, alamineAminotransferase: 20, aspartateAminotransferase: 30, totalProteins: 5.3, albumin: 2.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 20, aspartateAminotransferase: 26, totalProteins: 7.2, albumin: 4.5, albuminGlobulinRatio: 1.66, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 286, alamineAminotransferase: 21, aspartateAminotransferase: 27, totalProteins: 7.1, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 180, alamineAminotransferase: 30, aspartateAminotransferase: 42, totalProteins: 6.9, albumin: 3.8, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 48, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 20, aspartateAminotransferase: 40, totalProteins: 6.0, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 25, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 178, alamineAminotransferase: 26, aspartateAminotransferase: 27, totalProteins: 6.5, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 56, gender: 'Female', totalBilirubin: 5.9, directBilirubin: 2.5, alkalinePhosphatase: 290, alamineAminotransferase: 45, aspartateAminotransferase: 233, totalProteins: 5.6, albumin: 2.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 47, gender: 'Male', totalBilirubin: 8.7, directBilirubin: 4.0, alkalinePhosphatase: 298, alamineAminotransferase: 58, aspartateAminotransferase: 138, totalProteins: 5.8, albumin: 2.4, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 462, alamineAminotransferase: 70, aspartateAminotransferase: 82, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 196, alamineAminotransferase: 20, aspartateAminotransferase: 35, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 196, alamineAminotransferase: 20, aspartateAminotransferase: 35, totalProteins: 5.8, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 282, alamineAminotransferase: 36, aspartateAminotransferase: 32, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 11.0, directBilirubin: 4.9, alkalinePhosphatase: 750, alamineAminotransferase: 140, aspartateAminotransferase: 350, totalProteins: 5.5, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 39, gender: 'Male', totalBilirubin: 11.5, directBilirubin: 5.0, alkalinePhosphatase: 1050, alamineAminotransferase: 99, aspartateAminotransferase: 187, totalProteins: 6.2, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 58, gender: 'Female', totalBilirubin: 5.8, directBilirubin: 2.7, alkalinePhosphatase: 599, alamineAminotransferase: 43, aspartateAminotransferase: 66, totalProteins: 5.4, albumin: 1.8, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 60, gender: 'Female', totalBilirubin: 1.9, directBilirubin: 0.9, alkalinePhosphatase: 180, alamineAminotransferase: 42, aspartateAminotransferase: 62, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 1 },
    { age: 34, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.9, alkalinePhosphatase: 180, alamineAminotransferase: 42, aspartateAminotransferase: 62, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 4.5, directBilirubin: 2.3, alkalinePhosphatase: 282, alamineAminotransferase: 13, aspartateAminotransferase: 74, totalProteins: 7.0, albumin: 2.4, albuminGlobulinRatio: 0.52, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 75.0, directBilirubin: 3.6, alkalinePhosphatase: 332, alamineAminotransferase: 40, aspartateAminotransferase: 66, totalProteins: 6.2, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 3.0, directBilirubin: 1.5, alkalinePhosphatase: 292, alamineAminotransferase: 64, aspartateAminotransferase: 67, totalProteins: 5.6, albumin: 1.8, albuminGlobulinRatio: 0.47, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 22.8, directBilirubin: 12.6, alkalinePhosphatase: 962, alamineAminotransferase: 53, aspartateAminotransferase: 41, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 8.9, directBilirubin: 4.0, alkalinePhosphatase: 950, alamineAminotransferase: 33, aspartateAminotransferase: 32, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 72, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 200, alamineAminotransferase: 28, aspartateAminotransferase: 37, totalProteins: 6.2, albumin: 3.0, albuminGlobulinRatio: 0.93, liverPatient: 1 },
    { age: 75, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.6, alkalinePhosphatase: 298, alamineAminotransferase: 378, aspartateAminotransferase: 602, totalProteins: 6.6, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 14.1, directBilirubin: 7.6, alkalinePhosphatase: 750, alamineAminotransferase: 35, aspartateAminotransferase: 63, totalProteins: 5.0, albumin: 1.6, albuminGlobulinRatio: 0.47, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 34, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 34, totalProteins: 6.0, albumin: 3.7, albuminGlobulinRatio: 1.6, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 43, aspartateAminotransferase: 31, totalProteins: 7.3, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 74, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 482, alamineAminotransferase: 112, aspartateAminotransferase: 99, totalProteins: 5.7, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 78, gender: 'Male', totalBilirubin: 14.8, directBilirubin: 9.0, alkalinePhosphatase: 1020, alamineAminotransferase: 71, aspartateAminotransferase: 42, totalProteins: 5.3, albumin: 2.2, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 10.6, directBilirubin: 5.0, alkalinePhosphatase: 562, alamineAminotransferase: 37, aspartateAminotransferase: 29, totalProteins: 5.1, albumin: 1.8, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 8.0, directBilirubin: 4.6, alkalinePhosphatase: 386, alamineAminotransferase: 30, aspartateAminotransferase: 25, totalProteins: 5.5, albumin: 1.8, albuminGlobulinRatio: 0.48, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 2.8, directBilirubin: 1.3, alkalinePhosphatase: 250, alamineAminotransferase: 23, aspartateAminotransferase: 29, totalProteins: 2.7, albumin: 0.9, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 218, alamineAminotransferase: 33, aspartateAminotransferase: 37, totalProteins: 3.0, albumin: 1.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 170, alamineAminotransferase: 36, aspartateAminotransferase: 43, totalProteins: 3.8, albumin: 1.4, albuminGlobulinRatio: 0.58, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 171, alamineAminotransferase: 20, aspartateAminotransferase: 17, totalProteins: 5.4, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.4, alkalinePhosphatase: 201, alamineAminotransferase: 18, aspartateAminotransferase: 19, totalProteins: 6.9, albumin: 4.1, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 56, gender: 'Female', totalBilirubin: 1.5, directBilirubin: 0.4, alkalinePhosphatase: 298, alamineAminotransferase: 60, aspartateAminotransferase: 103, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 3.2, directBilirubin: 1.8, alkalinePhosphatase: 750, alamineAminotransferase: 79, aspartateAminotransferase: 145, totalProteins: 7.8, albumin: 3.2, albuminGlobulinRatio: 0.69, liverPatient: 1 },
    { age: 12, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 1.0, alkalinePhosphatase: 191, alamineAminotransferase: 114, aspartateAminotransferase: 247, totalProteins: 4.0, albumin: 1.6, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 614, alamineAminotransferase: 42, aspartateAminotransferase: 38, totalProteins: 4.5, albumin: 1.8, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 218, alamineAminotransferase: 32, aspartateAminotransferase: 28, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 56, gender: 'Male', totalBilirubin: 6.3, directBilirubin: 3.2, alkalinePhosphatase: 314, alamineAminotransferase: 118, aspartateAminotransferase: 114, totalProteins: 6.6, albumin: 3.7, albuminGlobulinRatio: 1.27, liverPatient: 1 },
    { age: 23, gender: 'Female', totalBilirubin: 5.8, directBilirubin: 3.0, alkalinePhosphatase: 257, alamineAminotransferase: 107, aspartateAminotransferase: 104, totalProteins: 6.6, albumin: 3.5, albuminGlobulinRatio: 1.12, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 2.3, directBilirubin: 0.6, alkalinePhosphatase: 272, alamineAminotransferase: 79, aspartateAminotransferase: 51, totalProteins: 6.6, albumin: 3.5, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 206, alamineAminotransferase: 30, aspartateAminotransferase: 25, totalProteins: 6.0, albumin: 3.1, albuminGlobulinRatio: 1.06, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.6, alkalinePhosphatase: 209, alamineAminotransferase: 48, aspartateAminotransferase: 32, totalProteins: 5.7, albumin: 3.0, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 22, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.0, alkalinePhosphatase: 1124, alamineAminotransferase: 30, aspartateAminotransferase: 54, totalProteins: 5.2, albumin: 1.9, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.1, alkalinePhosphatase: 664, alamineAminotransferase: 52, aspartateAminotransferase: 104, totalProteins: 6.0, albumin: 2.1, albuminGlobulinRatio: 0.53, liverPatient: 1 },
    { age: 11, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 142, alamineAminotransferase: 12, aspartateAminotransferase: 32, totalProteins: 5.7, albumin: 2.4, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 169, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 6.1, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 55, gender: 'Female', totalBilirubin: 27.2, directBilirubin: 11.8, alkalinePhosphatase: 1420, alamineAminotransferase: 790, aspartateAminotransferase: 1050, totalProteins: 6.1, albumin: 2.0, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 218, alamineAminotransferase: 50, aspartateAminotransferase: 53, totalProteins: 5.0, albumin: 2.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 218, alamineAminotransferase: 50, aspartateAminotransferase: 53, totalProteins: 5.0, albumin: 2.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 41, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 145, alamineAminotransferase: 19, aspartateAminotransferase: 23, totalProteins: 6.1, albumin: 3.1, albuminGlobulinRatio: 1.03, liverPatient: 0 },
    { age: 53, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 142, alamineAminotransferase: 27, aspartateAminotransferase: 21, totalProteins: 6.4, albumin: 3.5, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 32, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 135, alamineAminotransferase: 27, aspartateAminotransferase: 26, totalProteins: 6.4, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 49, gender: 'Male', totalBilirubin: 2.5, directBilirubin: 1.2, alkalinePhosphatase: 163, alamineAminotransferase: 28, aspartateAminotransferase: 22, totalProteins: 7.6, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 3.6, directBilirubin: 1.8, alkalinePhosphatase: 285, alamineAminotransferase: 50, aspartateAminotransferase: 60, totalProteins: 7.0, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 3.9, directBilirubin: 1.7, alkalinePhosphatase: 350, alamineAminotransferase: 950, aspartateAminotransferase: 1500, totalProteins: 6.7, albumin: 3.8, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 52, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 220, alamineAminotransferase: 53, aspartateAminotransferase: 95, totalProteins: 6.1, albumin: 2.8, albuminGlobulinRatio: 0.68, liverPatient: 1 },
    { age: 53, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 20, aspartateAminotransferase: 14, totalProteins: 4.1, albumin: 2.4, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 47, gender: 'Female', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 219, alamineAminotransferase: 60, aspartateAminotransferase: 180, totalProteins: 7.0, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 29, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.0, alkalinePhosphatase: 160, alamineAminotransferase: 82, aspartateAminotransferase: 127, totalProteins: 5.5, albumin: 3.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 46, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 401, alamineAminotransferase: 25, aspartateAminotransferase: 58, totalProteins: 7.5, albumin: 3.4, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 1.7, directBilirubin: 1.0, alkalinePhosphatase: 180, alamineAminotransferase: 18, aspartateAminotransferase: 34, totalProteins: 7.2, albumin: 3.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 17, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 100, alamineAminotransferase: 17, aspartateAminotransferase: 148, totalProteins: 5.0, albumin: 3.3, albuminGlobulinRatio: 1.9, liverPatient: 0 },
    { age: 23, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 116, alamineAminotransferase: 36, aspartateAminotransferase: 16, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 159, alamineAminotransferase: 30, aspartateAminotransferase: 31, totalProteins: 7.0, albumin: 4.3, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 289, alamineAminotransferase: 38, aspartateAminotransferase: 30, totalProteins: 4.8, albumin: 2.0, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 42, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 125, alamineAminotransferase: 41, aspartateAminotransferase: 39, totalProteins: 6.4, albumin: 3.4, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 49, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 147, alamineAminotransferase: 27, aspartateAminotransferase: 46, totalProteins: 5.0, albumin: 2.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 38, aspartateAminotransferase: 24, totalProteins: 7.3, albumin: 4.3, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 265, alamineAminotransferase: 40, aspartateAminotransferase: 28, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 42, gender: 'Female', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 175, alamineAminotransferase: 20, aspartateAminotransferase: 19, totalProteins: 7.1, albumin: 4.5, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 61, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.5, alkalinePhosphatase: 400, alamineAminotransferase: 56, aspartateAminotransferase: 44, totalProteins: 5.7, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 17, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 120, alamineAminotransferase: 45, aspartateAminotransferase: 51, totalProteins: 7.9, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 173, alamineAminotransferase: 38, aspartateAminotransferase: 62, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 186, alamineAminotransferase: 18, aspartateAminotransferase: 15, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 202, alamineAminotransferase: 26, aspartateAminotransferase: 13, totalProteins: 5.3, albumin: 2.6, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 48, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 26, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 23, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.6, alkalinePhosphatase: 196, alamineAminotransferase: 61, aspartateAminotransferase: 85, totalProteins: 6.7, albumin: 3.8, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 282, alamineAminotransferase: 85, aspartateAminotransferase: 231, totalProteins: 8.5, albumin: 4.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.6, alkalinePhosphatase: 157, alamineAminotransferase: 149, aspartateAminotransferase: 156, totalProteins: 7.9, albumin: 3.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 1.4, alkalinePhosphatase: 2110, alamineAminotransferase: 48, aspartateAminotransferase: 89, totalProteins: 6.2, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 285, alamineAminotransferase: 32, aspartateAminotransferase: 27, totalProteins: 7.7, albumin: 3.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 21, gender: 'Female', totalBilirubin: 1.5, directBilirubin: 0.6, alkalinePhosphatase: 360, alamineAminotransferase: 230, aspartateAminotransferase: 298, totalProteins: 4.5, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 300, alamineAminotransferase: 57, aspartateAminotransferase: 40, totalProteins: 7.9, albumin: 3.8, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 61, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 158, alamineAminotransferase: 20, aspartateAminotransferase: 16, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 40, aspartateAminotransferase: 35, totalProteins: 7.3, albumin: 4.7, albuminGlobulinRatio: 1.8, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 196, alamineAminotransferase: 69, aspartateAminotransferase: 48, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 32, aspartateAminotransferase: 30, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 30, aspartateAminotransferase: 23, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 25, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 316, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 8.5, albumin: 5.5, albuminGlobulinRatio: 1.8, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 218, alamineAminotransferase: 20, aspartateAminotransferase: 19, totalProteins: 6.3, albumin: 2.5, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 290, alamineAminotransferase: 15, aspartateAminotransferase: 18, totalProteins: 6.1, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 1.8, directBilirubin: 9.0, alkalinePhosphatase: 272, alamineAminotransferase: 22, aspartateAminotransferase: 79, totalProteins: 6.1, albumin: 2.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 25, aspartateAminotransferase: 28, totalProteins: 5.9, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 202, alamineAminotransferase: 37, aspartateAminotransferase: 29, totalProteins: 5.0, albumin: 2.6, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.3, alkalinePhosphatase: 498, alamineAminotransferase: 28, aspartateAminotransferase: 25, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 1.3, alkalinePhosphatase: 480, alamineAminotransferase: 38, aspartateAminotransferase: 22, totalProteins: 6.5, albumin: 3.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 152, alamineAminotransferase: 90, aspartateAminotransferase: 21, totalProteins: 7.1, albumin: 4.2, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 901, alamineAminotransferase: 23, aspartateAminotransferase: 17, totalProteins: 6.2, albumin: 3.5, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 335, alamineAminotransferase: 148, aspartateAminotransferase: 86, totalProteins: 5.6, albumin: 3.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 31, aspartateAminotransferase: 34, totalProteins: 6.4, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 30.5, directBilirubin: 14.2, alkalinePhosphatase: 285, alamineAminotransferase: 65, aspartateAminotransferase: 130, totalProteins: 5.2, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 7, gender: 'Male', totalBilirubin: 16.4, directBilirubin: 8.9, alkalinePhosphatase: 245, alamineAminotransferase: 56, aspartateAminotransferase: 87, totalProteins: 5.4, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 7.0, alkalinePhosphatase: 505, alamineAminotransferase: 205, aspartateAminotransferase: 140, totalProteins: 7.5, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 228, alamineAminotransferase: 55, aspartateAminotransferase: 54, totalProteins: 6.9, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 247, alamineAminotransferase: 55, aspartateAminotransferase: 92, totalProteins: 7.4, albumin: 4.3, albuminGlobulinRatio: 1.38, liverPatient: 0 },
    { age: 22, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 348, alamineAminotransferase: 30, aspartateAminotransferase: 34, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 42, gender: 'Female', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 195, alamineAminotransferase: 38, aspartateAminotransferase: 54, totalProteins: 6.3, albumin: 3.8, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 140, alamineAminotransferase: 12, aspartateAminotransferase: 29, totalProteins: 7.4, albumin: 3.5, albuminGlobulinRatio: 1.8, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 110, alamineAminotransferase: 15, aspartateAminotransferase: 20, totalProteins: 2.8, albumin: 1.6, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 53, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 235, alamineAminotransferase: 96, aspartateAminotransferase: 54, totalProteins: 9.5, albumin: 4.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 27, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 460, alamineAminotransferase: 152, aspartateAminotransferase: 231, totalProteins: 6.5, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 35, gender: 'Female', totalBilirubin: 18.5, directBilirubin: 9.5, alkalinePhosphatase: 380, alamineAminotransferase: 390, aspartateAminotransferase: 500, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 262, alamineAminotransferase: 15, aspartateAminotransferase: 18, totalProteins: 9.6, albumin: 4.7, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 25, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 196, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.8, alkalinePhosphatase: 180, alamineAminotransferase: 22, aspartateAminotransferase: 19, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 24, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 190, alamineAminotransferase: 25, aspartateAminotransferase: 20, totalProteins: 6.4, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 67, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.8, alkalinePhosphatase: 190, alamineAminotransferase: 45, aspartateAminotransferase: 40, totalProteins: 6.0, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 68, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 0.8, alkalinePhosphatase: 209, alamineAminotransferase: 25, aspartateAminotransferase: 20, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 1.4, alkalinePhosphatase: 144, alamineAminotransferase: 18, aspartateAminotransferase: 14, totalProteins: 8.3, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 70, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 123, alamineAminotransferase: 56, aspartateAminotransferase: 48, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 18, aspartateAminotransferase: 15, totalProteins: 7.4, albumin: 4.2, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 12, aspartateAminotransferase: 14, totalProteins: 7.0, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 53, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.7, alkalinePhosphatase: 316, alamineAminotransferase: 10, aspartateAminotransferase: 21, totalProteins: 6.0, albumin: 2.1, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 32, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 300, alamineAminotransferase: 30, aspartateAminotransferase: 48, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 1.5, directBilirubin: 0.5, alkalinePhosphatase: 575, alamineAminotransferase: 29, aspartateAminotransferase: 24, totalProteins: 7.9, albumin: 3.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 15, aspartateAminotransferase: 12, totalProteins: 8.6, albumin: 4.7, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.6, alkalinePhosphatase: 155, alamineAminotransferase: 15, aspartateAminotransferase: 20, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.5, alkalinePhosphatase: 239, alamineAminotransferase: 16, aspartateAminotransferase: 39, totalProteins: 7.5, albumin: 3.7, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 4.5, directBilirubin: 2.3, alkalinePhosphatase: 315, alamineAminotransferase: 120, aspartateAminotransferase: 105, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 37, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 250, alamineAminotransferase: 48, aspartateAminotransferase: 44, totalProteins: 8.6, albumin: 4.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 174, alamineAminotransferase: 32, aspartateAminotransferase: 14, totalProteins: 7.8, albumin: 4.2, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 56, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 245, alamineAminotransferase: 22, aspartateAminotransferase: 24, totalProteins: 7.1, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 69, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 191, alamineAminotransferase: 37, aspartateAminotransferase: 41, totalProteins: 7.7, albumin: 4.3, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 49, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.0, alkalinePhosphatase: 340, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 8.3, albumin: 4.5, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 49, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 78, aspartateAminotransferase: 41, totalProteins: 8.0, albumin: 3.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 234, alamineAminotransferase: 16, aspartateAminotransferase: 19, totalProteins: 7.9, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 28, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 159, alamineAminotransferase: 24, aspartateAminotransferase: 25, totalProteins: 6.9, albumin: 4.4, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 26, aspartateAminotransferase: 15, totalProteins: 7.9, albumin: 3.8, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 180, alamineAminotransferase: 32, aspartateAminotransferase: 25, totalProteins: 8.2, albumin: 4.4, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 55, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 280, alamineAminotransferase: 21, aspartateAminotransferase: 30, totalProteins: 6.7, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 46, gender: 'Female', totalBilirubin: 1.7, directBilirubin: 0.6, alkalinePhosphatase: 430, alamineAminotransferase: 28, aspartateAminotransferase: 32, totalProteins: 6.8, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 206, alamineAminotransferase: 18, aspartateAminotransferase: 17, totalProteins: 8.4, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 29, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 155, alamineAminotransferase: 21, aspartateAminotransferase: 17, totalProteins: 6.9, albumin: 3.8, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 53, gender: 'Female', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 195, alamineAminotransferase: 36, aspartateAminotransferase: 16, totalProteins: 7.9, albumin: 3.7, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 1.0, alkalinePhosphatase: 588, alamineAminotransferase: 74, aspartateAminotransferase: 113, totalProteins: 7.3, albumin: 2.4, albuminGlobulinRatio: 0.4, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 8.2, albumin: 4.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.7, alkalinePhosphatase: 527, alamineAminotransferase: 178, aspartateAminotransferase: 250, totalProteins: 8.0, albumin: 4.2, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 22, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 175, alamineAminotransferase: 48, aspartateAminotransferase: 22, totalProteins: 8.1, albumin: 4.6, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 40, gender: 'nan', totalBilirubin: 23.2, directBilirubin: 12.6, alkalinePhosphatase: 574, alamineAminotransferase: 43, aspartateAminotransferase: 47, totalProteins: 7.2, albumin: 3.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 46, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 7.9, albumin: 4.5, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 39, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.9, alkalinePhosphatase: 195, alamineAminotransferase: 24, aspartateAminotransferase: 65, totalProteins: 7.8, albumin: 4.3, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 29, aspartateAminotransferase: 82, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 10, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 42, aspartateAminotransferase: 30, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 3.7, directBilirubin: 2.2, alkalinePhosphatase: 216, alamineAminotransferase: 179, aspartateAminotransferase: 232, totalProteins: 7.8, albumin: 4.5, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 65, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 21, aspartateAminotransferase: 16, totalProteins: 8.1, albumin: 4.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 30, aspartateAminotransferase: 58, totalProteins: 5.2, albumin: 2.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.5, alkalinePhosphatase: 205, alamineAminotransferase: 36, aspartateAminotransferase: 34, totalProteins: 7.1, albumin: 3.9, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 40, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 302, alamineAminotransferase: 47, aspartateAminotransferase: 67, totalProteins: 6.7, albumin: 3.5, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 54, gender: 'Female', totalBilirubin: 2.6, directBilirubin: 1.2, alkalinePhosphatase: 171, alamineAminotransferase: 42, aspartateAminotransferase: 37, totalProteins: 5.4, albumin: 2.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 27, aspartateAminotransferase: 23, totalProteins: 6.7, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 1.2, directBilirubin: 0.4, alkalinePhosphatase: 358, alamineAminotransferase: 160, aspartateAminotransferase: 90, totalProteins: 8.3, albumin: 4.4, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 50, gender: 'Female', totalBilirubin: 3.3, directBilirubin: 1.6, alkalinePhosphatase: 174, alamineAminotransferase: 11, aspartateAminotransferase: 33, totalProteins: 7.6, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 29, aspartateAminotransferase: 20, totalProteins: 6.0, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 40, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 211, alamineAminotransferase: 14, aspartateAminotransferase: 23, totalProteins: 7.3, albumin: 4.1, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 2.0, directBilirubin: 0.9, alkalinePhosphatase: 157, alamineAminotransferase: 54, aspartateAminotransferase: 68, totalProteins: 6.1, albumin: 2.7, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 29, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.6, alkalinePhosphatase: 210, alamineAminotransferase: 62, aspartateAminotransferase: 56, totalProteins: 5.4, albumin: 2.2, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 7.1, directBilirubin: 3.3, alkalinePhosphatase: 258, alamineAminotransferase: 80, aspartateAminotransferase: 113, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 46, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 21, aspartateAminotransferase: 25, totalProteins: 5.9, albumin: 3.1, albuminGlobulinRatio: 1.1, liverPatient: 0 },
    { age: 73, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 350, alamineAminotransferase: 17, aspartateAminotransferase: 24, totalProteins: 7.4, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 182, alamineAminotransferase: 24, aspartateAminotransferase: 19, totalProteins: 8.9, albumin: 4.9, albuminGlobulinRatio: 1.2, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 6.7, directBilirubin: 3.6, alkalinePhosphatase: 458, alamineAminotransferase: 198, aspartateAminotransferase: 143, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 44, gender: 'Male', totalBilirubin: 2.5, directBilirubin: 1.2, alkalinePhosphatase: 375, alamineAminotransferase: 85, aspartateAminotransferase: 68, totalProteins: 6.4, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 405, alamineAminotransferase: 79, aspartateAminotransferase: 50, totalProteins: 6.1, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.4, alkalinePhosphatase: 215, alamineAminotransferase: 50, aspartateAminotransferase: 30, totalProteins: 5.9, albumin: 2.6, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 206, alamineAminotransferase: 44, aspartateAminotransferase: 33, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 650, alamineAminotransferase: 70, aspartateAminotransferase: 138, totalProteins: 6.6, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 66, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 36, aspartateAminotransferase: 32, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 64, gender: 'Male', totalBilirubin: 3.1, directBilirubin: 1.6, alkalinePhosphatase: 198, alamineAminotransferase: 40, aspartateAminotransferase: 28, totalProteins: 5.6, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 195, alamineAminotransferase: 60, aspartateAminotransferase: 40, totalProteins: 8.2, albumin: 5.0, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 43, gender: 'Male', totalBilirubin: 2.9, directBilirubin: 1.3, alkalinePhosphatase: 230, alamineAminotransferase: 32, aspartateAminotransferase: 44, totalProteins: 5.6, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 50, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 115, alamineAminotransferase: 14, aspartateAminotransferase: 11, totalProteins: 6.9, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 52, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 216, alamineAminotransferase: 349, aspartateAminotransferase: 105, totalProteins: 7.0, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 20, gender: 'Female', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 358, alamineAminotransferase: 19, aspartateAminotransferase: 14, totalProteins: 6.1, albumin: 2.8, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 16, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 158, alamineAminotransferase: 19, aspartateAminotransferase: 15, totalProteins: 6.6, albumin: 3.6, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 16, gender: 'Male', totalBilirubin: 1.8, directBilirubin: 0.8, alkalinePhosphatase: 145, alamineAminotransferase: 62, aspartateAminotransferase: 58, totalProteins: 5.7, albumin: 2.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 90, gender: 'Male', totalBilirubin: 1.3, directBilirubin: 0.4, alkalinePhosphatase: 195, alamineAminotransferase: 41, aspartateAminotransferase: 38, totalProteins: 5.3, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 144, alamineAminotransferase: 36, aspartateAminotransferase: 33, totalProteins: 8.2, albumin: 4.3, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.8, alkalinePhosphatase: 621, alamineAminotransferase: 110, aspartateAminotransferase: 176, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 150, alamineAminotransferase: 25, aspartateAminotransferase: 23, totalProteins: 7.5, albumin: 3.9, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.8, alkalinePhosphatase: 178, alamineAminotransferase: 13, aspartateAminotransferase: 26, totalProteins: 8.0, albumin: 4.6, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 32, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 256, alamineAminotransferase: 21, aspartateAminotransferase: 30, totalProteins: 8.5, albumin: 3.9, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 32, gender: 'Male', totalBilirubin: 2.1, directBilirubin: 0.7, alkalinePhosphatase: 205, alamineAminotransferase: 50, aspartateAminotransferase: 38, totalProteins: 6.8, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 176, alamineAminotransferase: 28, aspartateAminotransferase: 34, totalProteins: 5.6, albumin: 2.6, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 146, alamineAminotransferase: 42, aspartateAminotransferase: 70, totalProteins: 8.4, albumin: 4.9, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 52, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 218, alamineAminotransferase: 47, aspartateAminotransferase: 26, totalProteins: 6.6, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 31, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 23, aspartateAminotransferase: 28, totalProteins: 6.8, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 38, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.3, alkalinePhosphatase: 215, alamineAminotransferase: 21, aspartateAminotransferase: 15, totalProteins: 6.2, albumin: 2.9, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 68, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 26, aspartateAminotransferase: 29, totalProteins: 8.5, albumin: 4.4, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 65, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 183, alamineAminotransferase: 33, aspartateAminotransferase: 57, totalProteins: 6.8, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 46, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 176, alamineAminotransferase: 28, aspartateAminotransferase: 43, totalProteins: 5.3, albumin: 2.4, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 61, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 418, alamineAminotransferase: 28, aspartateAminotransferase: 35, totalProteins: 7.2, albumin: 4.1, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 61, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 271, alamineAminotransferase: 45, aspartateAminotransferase: 52, totalProteins: 6.1, albumin: 2.9, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 182, alamineAminotransferase: 22, aspartateAminotransferase: 20, totalProteins: 7.2, albumin: 3.9, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 130, alamineAminotransferase: 24, aspartateAminotransferase: 25, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 40, gender: 'Female', totalBilirubin: 22.6, directBilirubin: 11.4, alkalinePhosphatase: 558, alamineAminotransferase: 30, aspartateAminotransferase: 37, totalProteins: 7.8, albumin: 3.4, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 135, alamineAminotransferase: 30, aspartateAminotransferase: 29, totalProteins: 7.2, albumin: 4.4, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 22, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 326, alamineAminotransferase: 29, aspartateAminotransferase: 17, totalProteins: 8.7, albumin: 5.5, albuminGlobulinRatio: 1.7, liverPatient: 1 },
    { age: 35, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 140, alamineAminotransferase: 32, aspartateAminotransferase: 25, totalProteins: 7.6, albumin: 4.3, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 35, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 145, alamineAminotransferase: 26, aspartateAminotransferase: 23, totalProteins: 7.0, albumin: 4.0, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 3.5, directBilirubin: 1.6, alkalinePhosphatase: 206, alamineAminotransferase: 32, aspartateAminotransferase: 31, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 48, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 168, alamineAminotransferase: 35, aspartateAminotransferase: 33, totalProteins: 7.0, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 51, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 202, alamineAminotransferase: 12, aspartateAminotransferase: 13, totalProteins: 6.1, albumin: 3.0, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 29, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 192, alamineAminotransferase: 20, aspartateAminotransferase: 41, totalProteins: 7.3, albumin: 3.3, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 28, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 185, alamineAminotransferase: 16, aspartateAminotransferase: 22, totalProteins: 7.3, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 54, gender: 'Male', totalBilirubin: 1.7, directBilirubin: 0.8, alkalinePhosphatase: 331, alamineAminotransferase: 36, aspartateAminotransferase: 53, totalProteins: 7.3, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 188, alamineAminotransferase: 28, aspartateAminotransferase: 43, totalProteins: 8.1, albumin: 3.3, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 55, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 172, alamineAminotransferase: 27, aspartateAminotransferase: 22, totalProteins: 6.7, albumin: 3.2, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.7, alkalinePhosphatase: 159, alamineAminotransferase: 10, aspartateAminotransferase: 12, totalProteins: 4.9, albumin: 2.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 3.7, directBilirubin: 2.1, alkalinePhosphatase: 490, alamineAminotransferase: 115, aspartateAminotransferase: 91, totalProteins: 6.5, albumin: 2.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 29, aspartateAminotransferase: 30, totalProteins: 7.4, albumin: 4.1, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.4, alkalinePhosphatase: 105, alamineAminotransferase: 25, aspartateAminotransferase: 21, totalProteins: 7.5, albumin: 4.2, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 33, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 160, alamineAminotransferase: 34, aspartateAminotransferase: 20, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 65, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 160, alamineAminotransferase: 31, aspartateAminotransferase: 40, totalProteins: 7.3, albumin: 3.8, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 35, gender: 'Female', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 102, alamineAminotransferase: 31, aspartateAminotransferase: 35, totalProteins: 6.3, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 148, alamineAminotransferase: 23, aspartateAminotransferase: 35, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 25, aspartateAminotransferase: 20, totalProteins: 6.9, albumin: 3.7, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 7.5, directBilirubin: 4.3, alkalinePhosphatase: 149, alamineAminotransferase: 94, aspartateAminotransferase: 92, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 44, gender: 'Male', totalBilirubin: 2.7, directBilirubin: 1.3, alkalinePhosphatase: 580, alamineAminotransferase: 142, aspartateAminotransferase: 68, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 36, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 310, alamineAminotransferase: 37, aspartateAminotransferase: 56, totalProteins: 5.9, albumin: 2.5, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 140, alamineAminotransferase: 24, aspartateAminotransferase: 20, totalProteins: 6.3, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 42, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 175, alamineAminotransferase: 30, aspartateAminotransferase: 32, totalProteins: 6.4, albumin: 3.4, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 33, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 152, alamineAminotransferase: 28, aspartateAminotransferase: 70, totalProteins: 6.3, albumin: 3.1, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 25, aspartateAminotransferase: 50, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Female', totalBilirubin: 1.0, directBilirubin: 0.2, alkalinePhosphatase: 205, alamineAminotransferase: 137, aspartateAminotransferase: 145, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 24, aspartateAminotransferase: 20, totalProteins: 6.4, albumin: 3.2, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 4, gender: 'Male', totalBilirubin: 7.3, directBilirubin: 3.7, alkalinePhosphatase: 92, alamineAminotransferase: 44, aspartateAminotransferase: 236, totalProteins: 6.8, albumin: 1.6, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 162, alamineAminotransferase: 155, aspartateAminotransferase: 108, totalProteins: 8.1, albumin: 4.0, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 43, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 199, alamineAminotransferase: 19, aspartateAminotransferase: 22, totalProteins: 6.3, albumin: 3.6, albuminGlobulinRatio: 1.3, liverPatient: 0 },
    { age: 40, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 20, aspartateAminotransferase: 26, totalProteins: 6.8, albumin: 3.9, albuminGlobulinRatio: 1.3, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 215, alamineAminotransferase: 15, aspartateAminotransferase: 21, totalProteins: 7.6, albumin: 4.0, albuminGlobulinRatio: 1.1, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 180, alamineAminotransferase: 18, aspartateAminotransferase: 58, totalProteins: 6.7, albumin: 3.7, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 65, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.2, alkalinePhosphatase: 719, alamineAminotransferase: 157, aspartateAminotransferase: 108, totalProteins: 7.2, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 2.4, directBilirubin: 1.1, alkalinePhosphatase: 554, alamineAminotransferase: 141, aspartateAminotransferase: 73, totalProteins: 7.5, albumin: 3.6, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 5.0, directBilirubin: 2.6, alkalinePhosphatase: 555, alamineAminotransferase: 284, aspartateAminotransferase: 190, totalProteins: 6.5, albumin: 3.3, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 54, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 215, alamineAminotransferase: 440, aspartateAminotransferase: 850, totalProteins: 5.0, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 2.3, directBilirubin: 0.8, alkalinePhosphatase: 509, alamineAminotransferase: 28, aspartateAminotransferase: 44, totalProteins: 6.9, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 35, gender: 'Male', totalBilirubin: 4.9, directBilirubin: 2.7, alkalinePhosphatase: 190, alamineAminotransferase: 33, aspartateAminotransferase: 71, totalProteins: 7.1, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 208, alamineAminotransferase: 15, aspartateAminotransferase: 30, totalProteins: 4.6, albumin: 2.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 45, gender: 'Male', totalBilirubin: 1.4, directBilirubin: 0.6, alkalinePhosphatase: 260, alamineAminotransferase: 28, aspartateAminotransferase: 24, totalProteins: 5.2, albumin: 2.2, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 48, gender: 'Female', totalBilirubin: 1.3, directBilirubin: 0.3, alkalinePhosphatase: 690, alamineAminotransferase: 93, aspartateAminotransferase: 40, totalProteins: 3.6, albumin: 2.7, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 58, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 862, alamineAminotransferase: 76, aspartateAminotransferase: 180, totalProteins: 6.3, albumin: 2.7, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 592, alamineAminotransferase: 26, aspartateAminotransferase: 29, totalProteins: 7.1, albumin: 4.2, albuminGlobulinRatio: 1.4, liverPatient: 0 },
    { age: 50, gender: 'Male', totalBilirubin: 4.2, directBilirubin: 2.3, alkalinePhosphatase: 450, alamineAminotransferase: 69, aspartateAminotransferase: 50, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 8.2, directBilirubin: 3.9, alkalinePhosphatase: 1350, alamineAminotransferase: 52, aspartateAminotransferase: 65, totalProteins: 6.7, albumin: 2.9, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 18, gender: 'Male', totalBilirubin: 10.9, directBilirubin: 5.1, alkalinePhosphatase: 1350, alamineAminotransferase: 48, aspartateAminotransferase: 57, totalProteins: 6.4, albumin: 2.3, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 13, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 163, alamineAminotransferase: 48, aspartateAminotransferase: 71, totalProteins: 7.1, albumin: 3.7, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 34, gender: 'Female', totalBilirubin: 1.2, directBilirubin: 0.5, alkalinePhosphatase: 246, alamineAminotransferase: 34, aspartateAminotransferase: 42, totalProteins: 6.9, albumin: 3.4, albuminGlobulinRatio: 0.97, liverPatient: 1 },
    { age: 56, gender: 'Male', totalBilirubin: 1.6, directBilirubin: 0.9, alkalinePhosphatase: 178, alamineAminotransferase: 44, aspartateAminotransferase: 59, totalProteins: 6.5, albumin: 3.9, albuminGlobulinRatio: 1.5, liverPatient: 0 },
    { age: 50, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 240, alamineAminotransferase: 12, aspartateAminotransferase: 15, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 57, gender: 'Male', totalBilirubin: 0.4, directBilirubin: 0.1, alkalinePhosphatase: 100, alamineAminotransferase: 59, aspartateAminotransferase: 126, totalProteins: 4.3, albumin: 2.5, albuminGlobulinRatio: 1.4, liverPatient: 1 },
    { age: 45, gender: 'Female', totalBilirubin: 1.3, directBilirubin: 0.6, alkalinePhosphatase: 166, alamineAminotransferase: 49, aspartateAminotransferase: 42, totalProteins: 5.6, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 60, gender: 'Male', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 170, alamineAminotransferase: 33, aspartateAminotransferase: 66, totalProteins: 7.0, albumin: 3.0, albuminGlobulinRatio: 0.75, liverPatient: 1 },
    { age: 45, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 194, alamineAminotransferase: 10, aspartateAminotransferase: 12, totalProteins: 6.9, albumin: 3.3, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 23, gender: 'Male', totalBilirubin: 1.9, directBilirubin: 0.7, alkalinePhosphatase: 1750, alamineAminotransferase: 102, aspartateAminotransferase: 141, totalProteins: 5.5, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.1, alkalinePhosphatase: 182, alamineAminotransferase: 20, aspartateAminotransferase: 33, totalProteins: 4.8, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 22, gender: 'nan', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 236, alamineAminotransferase: 10, aspartateAminotransferase: 13, totalProteins: 6.7, albumin: 2.9, albuminGlobulinRatio: 0.76, liverPatient: 0 },
    { age: 74, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 55, aspartateAminotransferase: 87, totalProteins: 7.5, albumin: 4.6, albuminGlobulinRatio: 1.58, liverPatient: 1 },
    { age: 25, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 201, alamineAminotransferase: 31, aspartateAminotransferase: 24, totalProteins: 7.6, albumin: 3.8, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 31, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 194, alamineAminotransferase: 32, aspartateAminotransferase: 36, totalProteins: 7.5, albumin: 3.6, albuminGlobulinRatio: 0.92, liverPatient: 0 },
    { age: 24, gender: 'Female', totalBilirubin: 0.5, directBilirubin: 0.1, alkalinePhosphatase: 206, alamineAminotransferase: 28, aspartateAminotransferase: 21, totalProteins: 7.1, albumin: 4.5, albuminGlobulinRatio: 1.7, liverPatient: 0 },
    { age: 58, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 212, alamineAminotransferase: 41, aspartateAminotransferase: 80, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 51, gender: 'Female', totalBilirubin: 1.6, directBilirubin: 0.7, alkalinePhosphatase: 157, alamineAminotransferase: 15, aspartateAminotransferase: 44, totalProteins: 5.2, albumin: 2.5, albuminGlobulinRatio: 0.9, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 162, alamineAminotransferase: 30, aspartateAminotransferase: 90, totalProteins: 3.8, albumin: 1.4, albuminGlobulinRatio: 0.5, liverPatient: 1 },
    { age: 50, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 168, alamineAminotransferase: 25, aspartateAminotransferase: 18, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 55, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 198, alamineAminotransferase: 23, aspartateAminotransferase: 20, totalProteins: 7.0, albumin: 4.3, albuminGlobulinRatio: 1.5, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 2.3, directBilirubin: 1.1, alkalinePhosphatase: 292, alamineAminotransferase: 29, aspartateAminotransferase: 39, totalProteins: 4.1, albumin: 1.8, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 30, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 152, alamineAminotransferase: 35, aspartateAminotransferase: 81, totalProteins: 6.2, albumin: 3.2, albuminGlobulinRatio: 1.06, liverPatient: 1 },
    { age: 48, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 279, alamineAminotransferase: 40, aspartateAminotransferase: 46, totalProteins: 7.3, albumin: 4.0, albuminGlobulinRatio: 1.2, liverPatient: 0 },
    { age: 51, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 181, alamineAminotransferase: 35, aspartateAminotransferase: 20, totalProteins: 5.5, albumin: 2.7, albuminGlobulinRatio: 0.96, liverPatient: 1 },
    { age: 54, gender: 'Female', totalBilirubin: 23.3, directBilirubin: 12.8, alkalinePhosphatase: 1550, alamineAminotransferase: 425, aspartateAminotransferase: 511, totalProteins: 7.7, albumin: 3.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 0.9, directBilirubin: 0.2, alkalinePhosphatase: 173, alamineAminotransferase: 26, aspartateAminotransferase: 27, totalProteins: 6.2, albumin: 3.1, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 26, gender: 'Male', totalBilirubin: 7.9, directBilirubin: 4.3, alkalinePhosphatase: 282, alamineAminotransferase: 50, aspartateAminotransferase: 72, totalProteins: 6.0, albumin: 3.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 22, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 279, alamineAminotransferase: 20, aspartateAminotransferase: 25, totalProteins: 7.2, albumin: 3.2, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 35, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 224, alamineAminotransferase: 40, aspartateAminotransferase: 23, totalProteins: 7.1, albumin: 3.0, albuminGlobulinRatio: 0.7, liverPatient: 1 },
    { age: 38, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.2, alkalinePhosphatase: 159, alamineAminotransferase: 15, aspartateAminotransferase: 16, totalProteins: 7.0, albumin: 3.5, albuminGlobulinRatio: 1.0, liverPatient: 0 },
    { age: 14, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 186, alamineAminotransferase: 25, aspartateAminotransferase: 22, totalProteins: 6.8, albumin: 3.4, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 30, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 189, alamineAminotransferase: 22, aspartateAminotransferase: 43, totalProteins: 7.4, albumin: 3.1, albuminGlobulinRatio: 0.7, liverPatient: 0 },
    { age: 30, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 192, alamineAminotransferase: 28, aspartateAminotransferase: 35, totalProteins: 6.9, albumin: 3.4, albuminGlobulinRatio: 0.9, liverPatient: 0 },
    { age: 36, gender: 'Male', totalBilirubin: 6.8, directBilirubin: 3.2, alkalinePhosphatase: 140, alamineAminotransferase: 37, aspartateAminotransferase: 19, totalProteins: 3.6, albumin: 0.9, albuminGlobulinRatio: 0.3, liverPatient: 1 },
    { age: 12, gender: 'Male', totalBilirubin: 1.1, directBilirubin: 0.5, alkalinePhosphatase: 686, alamineAminotransferase: 16, aspartateAminotransferase: 46, totalProteins: 5.7, albumin: 1.5, albuminGlobulinRatio: 0.35, liverPatient: 1 },
    { age: 60, gender: 'Male', totalBilirubin: 2.2, directBilirubin: 1.0, alkalinePhosphatase: 215, alamineAminotransferase: 159, aspartateAminotransferase: 51, totalProteins: 5.5, albumin: 2.5, albuminGlobulinRatio: 0.8, liverPatient: 1 },
    { age: 42, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 309, alamineAminotransferase: 55, aspartateAminotransferase: 23, totalProteins: 6.8, albumin: 4.1, albuminGlobulinRatio: 1.51, liverPatient: 1 },
    { age: 36, gender: 'Female', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 110, alamineAminotransferase: 22, aspartateAminotransferase: 18, totalProteins: 6.4, albumin: 2.5, albuminGlobulinRatio: 0.64, liverPatient: 1 },
    { age: 24, gender: 'Male', totalBilirubin: 0.8, directBilirubin: 0.1, alkalinePhosphatase: 130, alamineAminotransferase: 23, aspartateAminotransferase: 42, totalProteins: 8.0, albumin: 4.0, albuminGlobulinRatio: 1.0, liverPatient: 1 },
    { age: 62, gender: 'Male', totalBilirubin: 0.7, directBilirubin: 0.2, alkalinePhosphatase: 164, alamineAminotransferase: 21, aspartateAminotransferase: 53, totalProteins: 4.5, albumin: 1.4, albuminGlobulinRatio: 0.45, liverPatient: 0 },
    { age: 21, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 270, alamineAminotransferase: 23, aspartateAminotransferase: 42, totalProteins: 5.1, albumin: 2.0, albuminGlobulinRatio: 0.5, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 0.6, directBilirubin: 0.1, alkalinePhosphatase: 137, alamineAminotransferase: 22, aspartateAminotransferase: 16, totalProteins: 4.9, albumin: 1.9, albuminGlobulinRatio: 0.6, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 90, alamineAminotransferase: 18, aspartateAminotransferase: 108, totalProteins: 6.8, albumin: 3.1, albuminGlobulinRatio: 0.8, liverPatient: 0 },
    { age: 26, gender: 'Male', totalBilirubin: 1.0, directBilirubin: 0.3, alkalinePhosphatase: 190, alamineAminotransferase: 30, aspartateAminotransferase: 54, totalProteins: 5.3, albumin: 2.1, albuminGlobulinRatio: 0.6, liverPatient: 1 },
    { age: 36, gender: 'Female', totalBilirubin: 0.8, directBilirubin: 0.2, alkalinePhosphatase: 165, alamineAminotransferase: 22, aspartateAminotransferase: 32, totalProteins: 4.4, albumin: 2.0, albuminGlobulinRatio: 0.8, liverPatient: 1 },
  ];
  

const Datasets: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liverData, setLiverData] = useState<LiverPatientData[]>(MOCK_LIVER_DATA);
  const [tabValue, setTabValue] = useState(0);
  const [selectedVisualization, setSelectedVisualization] = useState('barchart');

  // Color palette for visualizations
  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
    '#9c27b0',
    '#3f51b5',
    '#2196f3',
    '#03a9f4'
  ];

  // Fetch liver patient data
  useEffect(() => {
    // This would typically fetch from the actual API endpoint
    // For now we're using mock data
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLiverData(MOCK_LIVER_DATA);
      setLoading(false);
    }, 1000);
    
    // Actual API call would look like this:
    /*
    const fetchLiverData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/api/datasets/liver`);
        setLiverData(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching liver data:', err);
        setError('Failed to load liver patient dataset. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchLiverData();
    */
  }, []);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Generate summary statistics for data
  const generateStats = () => {
    if (!liverData.length) return null;
    
    const totalPatients = liverData.length;
    const liverPatients = liverData.filter(p => p.liverPatient === 1).length;
    const nonLiverPatients = totalPatients - liverPatients;
    const malePatients = liverData.filter(p => p.gender === 'Male').length;
    const femalePatients = liverData.filter(p => p.gender === 'Female').length;
    
    const ageGroups = {
      'Under 30': liverData.filter(p => p.age < 30).length,
      '30-45': liverData.filter(p => p.age >= 30 && p.age < 45).length,
      '45-60': liverData.filter(p => p.age >= 45 && p.age < 60).length,
      'Over 60': liverData.filter(p => p.age >= 60).length
    };
    
    return {
      totalPatients,
      liverPatients,
      nonLiverPatients,
      malePatients,
      femalePatients,
      ageGroups
    };
  };
  
  const stats = generateStats();
  
  // Prepare data for visualizations
  const genderDistributionData = [
    { name: 'Male', value: stats?.malePatients || 0 },
    { name: 'Female', value: stats?.femalePatients || 0 }
  ];
  const handleDownloadCSV = () => {
    // Créer l'en-tête du CSV
    const headers = [
      'Age',
      'Gender',
      'Total Bilirubin',
      'Direct Bilirubin',
      'Alkaline Phosphatase',
      'Alamine Aminotransferase',
      'Aspartate Aminotransferase',
      'Total Proteins',
      'Albumin',
      'Albumin Globulin Ratio',
      'Liver Patient'
    ].join(',');
  
    // Convertir les données en format CSV
    const csvData = liverData.map(patient => [
      patient.age,
      patient.gender,
      patient.totalBilirubin,
      patient.directBilirubin,
      patient.alkalinePhosphatase,
      patient.alamineAminotransferase,
      patient.aspartateAminotransferase,
      patient.totalProteins,
      patient.albumin,
      patient.albuminGlobulinRatio,
      patient.liverPatient
    ].join(','));
  
    // Combiner l'en-tête et les données
    const csvContent = [headers, ...csvData].join('\n');
  
    // Créer le blob et le lien de téléchargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'liver_patient_data.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const diagnosisDistributionData = [
    { name: 'Liver Disease', value: stats?.liverPatients || 0 },
    { name: 'No Liver Disease', value: stats?.nonLiverPatients || 0 }
  ];
  
  const ageDistributionData = stats ? Object.entries(stats.ageGroups).map(([range, count]) => ({
    name: range,
    value: count
  })) : [];
  
  const scatterData = liverData.map((patient, index) => ({
    x: patient.alamineAminotransferase,
    y: patient.aspartateAminotransferase,
    z: patient.liverPatient === 1 ? 100 : 50,
    name: `Patient ${index + 1}`,
    category: patient.liverPatient === 1 ? 'Liver Disease' : 'No Liver Disease'
  }));


//

const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);

const handleExportClick = (event: React.MouseEvent<HTMLElement>) => {
  setExportAnchorEl(event.currentTarget);
};

const handleExportClose = () => {
  setExportAnchorEl(null);
};

const handleExportData = (format: string) => {
  handleExportClose();
  
  // Créer l'en-tête du fichier
  const headers = [
    'Age',
    'Gender',
    'Total Bilirubin',
    'Direct Bilirubin',
    'Alkaline Phosphatase',
    'Alamine Aminotransferase',
    'Aspartate Aminotransferase',
    'Total Proteins',
    'Albumin',
    'Albumin Globulin Ratio',
    'Liver Patient'
  ];

  // Convertir les données
  const rows = liverData.map((patient: LiverPatientData) => [
    patient.age,
    patient.gender,
    patient.totalBilirubin,
    patient.directBilirubin,
    patient.alkalinePhosphatase,
    patient.alamineAminotransferase,
    patient.aspartateAminotransferase,
    patient.totalProteins,
    patient.albumin,
    patient.albuminGlobulinRatio,
    patient.liverPatient
  ]);

  let content = '';
  let mimeType = '';
  let fileExtension = '';

  switch (format) {
    case 'csv':
      content = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      mimeType = 'text/csv';
      fileExtension = 'csv';
      break;
    case 'tsv':
      content = [headers.join('\t'), ...rows.map(row => row.join('\t'))].join('\n');
      mimeType = 'text/tab-separated-values';
      fileExtension = 'tsv';
      break;
    case 'excel':
      // Pour Excel, nous utilisons CSV avec une extension .xls
      content = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      mimeType = 'application/vnd.ms-excel';
      fileExtension = 'xls';
      break;
    case 'analysis':
      // Générer des statistiques descriptives
      const stats = {
        'Total Patients': liverData.length,
        'Gender Distribution': {
          'Male': liverData.filter(p => p.gender === 'Male').length,
          'Female': liverData.filter(p => p.gender === 'Female').length
        },
        'Age Statistics': {
          'Average': liverData.reduce((acc, p) => acc + p.age, 0) / liverData.length,
          'Min': Math.min(...liverData.map(p => p.age)),
          'Max': Math.max(...liverData.map(p => p.age))
        },
        'Liver Disease': {
          'Positive': liverData.filter(p => p.liverPatient === 1).length,
          'Negative': liverData.filter(p => p.liverPatient === 0).length
        }
      };

      content = JSON.stringify(stats, null, 2);
      mimeType = 'application/json';
      fileExtension = 'json';
      break;
  }

  // Créer et télécharger le fichier
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `liver_patient_data.${fileExtension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

//


  // Dataset description
  const datasetDescription = {
    name: "Liver Patient Dataset (LPD)",
    source: "ILPD (Indian Liver Patient Dataset)",
    description: "This dataset contains liver patient records collected from North East of Andhra Pradesh, India. The dataset is used to predict whether a patient has liver disease based on various clinical and demographic features.",
    variables: [
      { name: "Age", description: "Age of the patient in years" },
      { name: "Gender", description: "Gender of the patient (Male/Female)" },
      { name: "Total Bilirubin", description: "Total bilirubin level in mg/dL" },
      { name: "Direct Bilirubin", description: "Direct bilirubin level in mg/dL" },
      { name: "Alkaline Phosphatase", description: "Alkaline Phosphatase level in IU/L" },
      { name: "Alamine Aminotransferase", description: "Alamine Aminotransferase level in IU/L" },
      { name: "Aspartate Aminotransferase", description: "Aspartate Aminotransferase level in IU/L" },
      { name: "Total Proteins", description: "Total proteins level in g/dL" },
      { name: "Albumin", description: "Albumin level in g/dL" },
      { name: "Albumin/Globulin Ratio", description: "Ratio of albumin to globulin" },
      { name: "Liver Patient", description: "Target variable (1 = Liver Patient, 0 = Not Liver Patient)" }
    ]
  };

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Header section */}
        <Grid item xs={12}>
          <Paper 
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0, 
              opacity: 0.1,
              backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")'
            }} />
            
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Medical Research Datasets
              </Typography>
              <Typography variant="subtitle1">
                Explore anonymized medical datasets for research purposes. All data has been processed to protect patient privacy.
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Error alert if any */}
        {error && (
          <Grid item xs={12}>
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          </Grid>
        )}

        {/* Loading state */}
        {loading && (
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Grid>
        )}

        {!loading && !error && (
          <>
            {/* Dataset selection and information */}
            <Grid item xs={12}>
              <StyledCard>
                <CardHeader 
                  title={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <StorageIcon sx={{ mr: 1 }} />
                      <Typography variant="h6">Liver Patient Dataset (LPD)</Typography>
                    </Box>
                  }
                  action={
                    <Button 
                      variant="contained" 
                      startIcon={<DownloadIcon />}
                      sx={{ borderRadius: 2 }}
                      onClick={handleDownloadCSV}
                    >
                      Download CSV
                    </Button>
                  }
                />
                <Divider />
                <CardContent>
                  <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography fontWeight="medium">About this Dataset</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" paragraph>
                        {datasetDescription.description}
                      </Typography>
                      
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        Variable Descriptions:
                      </Typography>
                      
                      <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell><Typography fontWeight="bold">Variable</Typography></TableCell>
                              <TableCell><Typography fontWeight="bold">Description</Typography></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {datasetDescription.variables.map((variable, index) => (
                              <TableRow key={index}>
                                <TableCell>{variable.name}</TableCell>
                                <TableCell>{variable.description}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                      
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label="Liver Disease" color="primary" size="small" />
                        <Chip label="Medical" color="secondary" size="small" />
                        <Chip label="Healthcare" color="info" size="small" />
                        <Chip label="Anonymized" color="success" size="small" />
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                </CardContent>
              </StyledCard>
            </Grid>

            {/* Dataset Statistics */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Dataset Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <StyledCard>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Total Records
                      </Typography>
                      <Typography variant="h4" component="div" fontWeight="bold">
                        {stats?.totalPatients}
                      </Typography>
                    </CardContent>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StyledCard>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Liver Disease Cases
                      </Typography>
                      <Typography variant="h4" component="div" fontWeight="bold" color="primary">
                        {stats?.liverPatients}
                      </Typography>
                    </CardContent>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StyledCard>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Male Patients
                      </Typography>
                      <Typography variant="h4" component="div" fontWeight="bold" color="info.main">
                        {stats?.malePatients}
                      </Typography>
                    </CardContent>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StyledCard>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Female Patients
                      </Typography>
                      <Typography variant="h4" component="div" fontWeight="bold" color="secondary.main">
                        {stats?.femalePatients}
                      </Typography>
                    </CardContent>
                  </StyledCard>
                </Grid>
              </Grid>
            </Grid>

            {/* Dataset Visualization */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, mt: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Data Visualization</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={() => {
                      // Trouver le conteneur SVG
                      const svgElement = document.querySelector('.recharts-wrapper svg');
                      if (svgElement) {
                        // Créer un canvas temporaire
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        
                        // Obtenir les dimensions du SVG
                        const svgData = new XMLSerializer().serializeToString(svgElement);
                        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
                        const url = URL.createObjectURL(svgBlob);
                        
                        // Créer une image à partir du SVG
                        const img = new Image();
                        img.onload = () => {
                          // Définir les dimensions du canvas
                          canvas.width = img.width;
                          canvas.height = img.height;
                          
                          // Dessiner l'image sur le canvas
                          ctx?.drawImage(img, 0, 0);
                          
                          // Convertir en PNG et télécharger
                          const pngUrl = canvas.toDataURL('image/png');
                          const downloadLink = document.createElement('a');
                          downloadLink.href = pngUrl;
                          downloadLink.download = `dataset-visualization-${selectedVisualization}-${tabValue}.png`;
                          document.body.appendChild(downloadLink);
                          downloadLink.click();
                          document.body.removeChild(downloadLink);
                          
                          // Nettoyer
                          URL.revokeObjectURL(url);
                        };
                        img.src = url;
                      }
                    }}
                    size="small"
                  >
                    Download
                  </Button>
                  <FormControl variant="outlined" size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Visualization Type</InputLabel>
                    <Select
                      value={selectedVisualization}
                      onChange={(e) => setSelectedVisualization(e.target.value as string)}
                      label="Visualization Type"
                    >
                      <MenuItem value="barchart"><Box sx={{ display: 'flex', alignItems: 'center' }}><BarChartIcon sx={{ mr: 1 }} /> Bar Chart</Box></MenuItem>
                      <MenuItem value="piechart"><Box sx={{ display: 'flex', alignItems: 'center' }}><PieChartIcon sx={{ mr: 1 }} /> Pie Chart</Box></MenuItem>
                      <MenuItem value="scatterchart"><Box sx={{ display: 'flex', alignItems: 'center' }}><BubbleChartIcon sx={{ mr: 1 }} /> Scatter Plot</Box></MenuItem>
                      <MenuItem value="linechart"><Box sx={{ display: 'flex', alignItems: 'center' }}><LineChartIcon sx={{ mr: 1 }} /> Line Chart</Box></MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                </Box>
                
                <Box sx={{ mt: 3 }}>
                  <Tabs 
                    value={tabValue} 
                    onChange={handleTabChange} 
                    variant="scrollable" 
                    scrollButtons="auto"
                    sx={{ mb: 2 }}
                  >
                    <Tab label="Gender Distribution" />
                    <Tab label="Disease Distribution" />
                    <Tab label="Age Groups" />
                    <Tab label="Enzyme Correlation" />
                  </Tabs>
                
                  {/* Gender Distribution */}
                  {tabValue === 0 && (
                    <Box sx={{ height: 400, width: '100%' }}>
                      {selectedVisualization === 'barchart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={genderDistributionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Bar dataKey="value" name="Number of Patients" fill={theme.palette.primary.main} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                      {selectedVisualization === 'piechart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={genderDistributionData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={150}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {genderDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  )}
                  
                  {/* Disease Distribution */}
                  {tabValue === 1 && (
                    <Box sx={{ height: 400, width: '100%' }}>
                      {selectedVisualization === 'barchart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={diagnosisDistributionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Bar dataKey="value" name="Number of Patients" fill={theme.palette.secondary.main} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                      {selectedVisualization === 'piechart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={diagnosisDistributionData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={150}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {diagnosisDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  )}
                  
                  {/* Age Distribution */}
                  {tabValue === 2 && (
                    <Box sx={{ height: 400, width: '100%' }}>
                      {selectedVisualization === 'barchart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={ageDistributionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Bar dataKey="value" name="Number of Patients" fill={theme.palette.info.main} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                      {selectedVisualization === 'piechart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={ageDistributionData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={150}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {ageDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  )}
                  
                  {/* Scatter Plot of Enzymes */}
                  {tabValue === 3 && (
                    <Box sx={{ height: 400, width: '100%' }}>
                      {selectedVisualization === 'scatterchart' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <ScatterChart>
                            <CartesianGrid />
                            <XAxis 
                              type="number" 
                              dataKey="x" 
                              name="Alamine Aminotransferase" 
                              unit=" IU/L"
                            />
                            <YAxis 
                              type="number" 
                              dataKey="y" 
                              name="Aspartate Aminotransferase" 
                              unit=" IU/L"
                            />
                            <ZAxis 
                              type="number"
                              dataKey="z"
                              range={[50, 150]}
                              name="Size"
                            />
                            <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Legend />
                            <Scatter 
                              name="Liver Disease" 
                              data={scatterData.filter(d => d.category === 'Liver Disease')} 
                              fill={theme.palette.error.main}
                            />
                            <Scatter 
                              name="No Liver Disease" 
                              data={scatterData.filter(d => d.category === 'No Liver Disease')} 
                              fill={theme.palette.success.main}
                            />
                          </ScatterChart>
                        </ResponsiveContainer>
                      )}
                      {selectedVisualization === 'linechart' && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                          <Typography>
                            Scatter visualization is recommended for this data. Please select scatter plot.
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>

            {/* Raw Data Preview */}
            <Grid item xs={12} sx={{ mt: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Data Preview</Typography>
                <Button 
                  variant="outlined" 
                  startIcon={<TableChartIcon />}
                  size="small"
                  onClick={handleExportClick}
                >
                  Export Data
                </Button>
                <Menu
                  anchorEl={exportAnchorEl}
                  open={Boolean(exportAnchorEl)}
                  onClose={handleExportClose}
                >
                  <MenuItem onClick={() => handleExportData('csv')}>
                    <ListItemIcon>
                      <TableViewIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Export as CSV</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={() => handleExportData('tsv')}>
                    <ListItemIcon>
                      <TableViewIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Export as TSV</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={() => handleExportData('excel')}>
                    <ListItemIcon>
                      <TableViewIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Export as Excel</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={() => handleExportData('analysis')}>
                    <ListItemIcon>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Export Analysis</ListItemText>
                  </MenuItem>
                </Menu>
              </Box>
              
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, maxHeight: 400, overflow: 'auto' }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Age</TableCell>
                      <TableCell>Gender</TableCell>
                      <TableCell>Total Bilirubin</TableCell>
                      <TableCell>Direct Bilirubin</TableCell>
                      <TableCell>Alkaline Phosphatase</TableCell>
                      <TableCell>Alamine Aminotransferase</TableCell>
                      <TableCell>Aspartate Aminotransferase</TableCell>
                      <TableCell>Total Proteins</TableCell>
                      <TableCell>Albumin</TableCell>
                      <TableCell>A/G Ratio</TableCell>
                      <TableCell>Liver Patient</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {liverData.map((patient, index) => (
                      <TableRow key={index} hover>
                        <TableCell>{patient.age}</TableCell>
                        <TableCell>{patient.gender}</TableCell>
                        <TableCell>{patient.totalBilirubin}</TableCell>
                        <TableCell>{patient.directBilirubin}</TableCell>
                        <TableCell>{patient.alkalinePhosphatase}</TableCell>
                        <TableCell>{patient.alamineAminotransferase}</TableCell>
                        <TableCell>{patient.aspartateAminotransferase}</TableCell>
                        <TableCell>{patient.totalProteins}</TableCell>
                        <TableCell>{patient.albumin}</TableCell>
                        <TableCell>{patient.albuminGlobulinRatio}</TableCell>
                        <TableCell>
                          <Chip 
                            size="small"
                            label={patient.liverPatient === 1 ? 'Yes' : 'No'} 
                            color={patient.liverPatient === 1 ? 'error' : 'success'} 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            {/* Research Insights */}
            <Grid item xs={12} sx={{ mt: 3 }}>
              <StyledCard>
                <CardHeader title="Research Insights & Recommendations" />
                <Divider />
                <CardContent>
                  <Typography variant="body1" paragraph>
                    Based on the liver patient dataset analysis, several key insights emerge that may benefit further research:
                  </Typography>
                  
                  <Box sx={{ pl: 2 }}>
                    <Typography variant="body1" paragraph>
                      • <strong>Gender Distribution:</strong> There appears to be a higher prevalence of liver disease in males compared to females in this dataset.
                    </Typography>
                    
                    <Typography variant="body1" paragraph>
                      • <strong>Age Correlation:</strong> Patients over 60 years show the highest likelihood of liver disease, suggesting age as a significant risk factor.
                    </Typography>
                    
                    <Typography variant="body1" paragraph>
                      • <strong>Enzyme Levels:</strong> Elevated liver enzymes (ALT and AST) strongly correlate with liver disease diagnosis, particularly when both are elevated simultaneously.
                    </Typography>
                    
                    <Typography variant="body1" paragraph>
                      • <strong>Research Opportunity:</strong> The relationship between albumin/globulin ratio and disease severity presents an opportunity for deeper investigation.
                    </Typography>
                  </Box>
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="subtitle2">Research Recommendation</Typography>
                    <Typography variant="body2">
                      Consider exploring machine learning models to predict liver disease risk based on these biomarkers, potentially leading to improved early detection protocols.
                    </Typography>
                  </Alert>
                </CardContent>
              </StyledCard>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default Datasets; 