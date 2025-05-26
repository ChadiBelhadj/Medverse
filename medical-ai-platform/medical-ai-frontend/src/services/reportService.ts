import axios from 'axios';
import { API_BASE_URL } from '../config';

// Interfaces for report data
export interface Visualization {
  type: string;
  title: string;
  data: any;
  options?: any;
}

export interface TestResult {
  id?: string; // Allow undefined for new reports
  diagnosis: string;
  confidence: number;
  details: string;
  recommendations: string;
  date: string;
  testType: string;
  prediction?: number;
  probability?: number;
  findings?: string[];
  visualizations?: Visualization[];
  modelType?: string;
  thyroidType?: string;
  patientId?: string;
  patientNotes?: string;
}

/**
 * Save a medical test report to MongoDB
 * @param report The test result object
 * @param file Optional file that was uploaded/analyzed
 * @param patientNotes Patient's personal notes about the test
 * @param patientId The ID of the patient
 * @returns The saved report data
 */
export const saveReport = async (
  report: TestResult,
  file: File | null,
  patientNotes: string,
  patientId: string
): Promise<TestResult> => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    
    // Add the file if available
    if (file) {
      formData.append('file', file);
    }
    
    // Add the report data
    formData.append('report', JSON.stringify({
      ...report,
      patientId,
      patientNotes,
      date: report.date || new Date().toISOString(),
    }));
    
    // Make the API call to save the report
    const response = await axios.post(
      `${API_BASE_URL}/api/patient/reports`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error saving report:', error);
    throw error;
  }
};

/**
 * Fetch recent reports for a patient
 * @param patientId The patient's ID
 * @param limit Maximum number of reports to fetch
 * @returns An array of test results
 */
export const getPatientReports = async (
  patientId: string,
  limit: number = 10
): Promise<TestResult[]> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/patient/reports`,
      {
        params: { patientId, limit }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error fetching patient reports:', error);
    throw error;
  }
};

/**
 * Generate PDF report for a test result
 * @param reportId The ID of the saved report
 * @returns URL to download the generated PDF
 */
export const generatePdfReport = async (reportId: string): Promise<string> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/reports/generate-pdf`,
      { reportId }
    );
    
    return response.data.pdfUrl;
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw error;
  }
}; 