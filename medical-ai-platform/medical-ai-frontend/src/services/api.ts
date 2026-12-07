import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Configuration Axios avec intercepteurs pour ajouter le token
const api = axios.create({
  baseURL: API_URL,
});

// Ajouter le token d'authentification à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// API Services
export const authService = {
  login: async (email: string, password: string) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    const response = await api.post('/auth/login', formData);
    return response.data;
  },
};

export const imageService = {
  uploadImage: async (imageFile: File, metadata: any) => {
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('metadata', JSON.stringify(metadata));
    
    const response = await api.post('/images/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getUserImages: async (page = 1, limit = 10) => {
    const response = await api.get(`/images/user?page=${page}&limit=${limit}`);
    return response.data;
  },
  
  getImageById: async (imageId: string) => {
    const response = await api.get(`/images/${imageId}`);
    return response.data;
  },
  
  deleteImage: async (imageId: string) => {
    const response = await api.delete(`/images/${imageId}`);
    return response.data;
  },
};

export const aiService = {
  analyzeImage: async (imageId: string, modelName: string) => {
    const response = await api.post(`/ai/analyze/${imageId}`, { model_name: modelName });
    return response.data;
  },
  
  getAnalysisResult: async (resultId: string) => {
    const response = await api.get(`/ai/results/${resultId}`);
    return response.data;
  },
  
  getImageAnalyses: async (imageId: string) => {
    const response = await api.get(`/ai/results/image/${imageId}`);
    return response.data;
  },
  
  validateAnalysis: async (resultId: string, validation: boolean, notes: string) => {
    const response = await api.put(`/ai/validate/${resultId}`, {
      doctor_validation: validation,
      doctor_notes: notes
    });
    return response.data;
  },
  
  predictDiabetes: async (patientData: any) => {
    const response = await api.post('/ai/diabetes/predict', patientData);
    return response.data;
  },
  
  generateDiabetesReport: async (patientData: any, doctorInfo: any) => {
    const response = await api.post('/ai/diabetes/report', {
      patient_data: patientData,
      doctor_info: doctorInfo
    });
    return response.data;
  },
  
  generateDiabetesPDFReport: async (patientData: any, doctorInfo: any) => {
    const response = await api.post('/ai/diabetes/report/pdf', {
      patient_data: patientData,
      doctor_info: doctorInfo
    });
    return response.data;
  }
};

export default api; 