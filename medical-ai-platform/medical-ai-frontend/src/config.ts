// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Authentication settings
export const AUTH_SETTINGS = {
  tokenKey: 'authToken',
  userRoleKey: 'userRole',
  userIdKey: 'userId',
  userObjectKey: 'user',
  tokenExpiryMinutes: 1440, // 24 hours
  loginEndpoints: {
    standard: '/auth/login',
    metamask: '/auth/login/metamask'
  }
};

// Default redirect paths
export const REDIRECT_PATHS = {
  doctor: '/doctor',
  patient: '/patient',
  researcher: '/researcher'
};

// Available image types
export const IMAGE_TYPES = [
  { value: 'xray', label: 'X-Ray' },
  { value: 'mri', label: 'MRI' },
  { value: 'ct', label: 'CT Scan' },
  { value: 'ultrasound', label: 'Ultrasound' },
  { value: 'pathology', label: 'Pathology' },
  { value: 'other', label: 'Other' }
];

// Available body parts
export const BODY_PARTS = [
  { value: 'head', label: 'Head' },
  { value: 'chest', label: 'Chest' },
  { value: 'abdomen', label: 'Abdomen' },
  { value: 'pelvis', label: 'Pelvis' },
  { value: 'spine', label: 'Spine' },
  { value: 'upper_extremity', label: 'Upper Extremity' },
  { value: 'lower_extremity', label: 'Lower Extremity' },
  { value: 'other', label: 'Other' }
]; 