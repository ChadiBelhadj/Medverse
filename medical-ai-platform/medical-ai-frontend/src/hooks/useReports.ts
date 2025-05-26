import { useState, useEffect, useCallback } from 'react';
import { 
  saveReport, 
  getPatientReports, 
  generatePdfReport, 
  TestResult 
} from '../services/reportService';
import { useAuth } from '../contexts/AuthContext';

/**
 * Custom hook for managing patient reports with MongoDB
 * Provides methods for fetching, saving, and generating reports
 */
export function useReports() {
  const [reports, setReports] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Fetch reports from MongoDB
  const fetchReports = useCallback(async () => {
    if (!user?.id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const fetchedReports = await getPatientReports(user.id);
      setReports(fetchedReports);
    } catch (err: any) {
      console.error('Error fetching reports:', err);
      setError(err.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Save a report to MongoDB
  const saveReportToDb = useCallback(async (
    report: TestResult,
    file: File | null,
    notes: string
  ): Promise<TestResult> => {
    setLoading(true);
    setError(null);
    
    try {
      const savedReport = await saveReport(
        report,
        file,
        notes,
        user?.id || 'guest'
      );
      
      // Update local reports state with the new report
      setReports(prevReports => [savedReport, ...prevReports]);
      
      return savedReport;
    } catch (err: any) {
      console.error('Error saving report:', err);
      setError(err.message || 'Failed to save report');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Generate a PDF report
  const generatePdf = useCallback(async (reportId: string): Promise<string> => {
    setLoading(true);
    setError(null);
    
    try {
      const pdfUrl = await generatePdfReport(reportId);
      return pdfUrl;
    } catch (err: any) {
      console.error('Error generating PDF:', err);
      setError(err.message || 'Failed to generate PDF');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Load reports on initial mount and when user changes
  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return {
    reports,
    loading,
    error,
    fetchReports,
    saveReportToDb,
    generatePdf
  };
} 