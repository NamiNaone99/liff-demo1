import type { ChickenReport, ReportSubmissionResponse } from '../types/report';

class ReportService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || '';
  }

  async submitReport(report: ChickenReport): Promise<ReportSubmissionResponse> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured. Please set NEXT_PUBLIC_APPS_SCRIPT_URL in environment variables.');
    }

    console.log('=== SUBMIT REPORT DEBUG ===');
    console.log('Target URL:', this.baseUrl);
    console.log('Report data:', report);
    console.log('User agent:', navigator.userAgent);
    console.log('Current location:', window.location.href);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      // Use form data approach to avoid CORS preflight
      const formData = new URLSearchParams();
      formData.append('method', 'POST');
      formData.append('data', JSON.stringify(report));

      const requestOptions = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      };

      console.log('Request options:', requestOptions);
      console.log('Making fetch request...');

      const response = await fetch(this.baseUrl, requestOptions);

      clearTimeout(timeoutId);

      console.log('Response received!');
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response type:', response.type);
      console.log('Response url:', response.url);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error text:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const responseText = await response.text();
      console.log('Raw response text:', responseText);

      const result: ReportSubmissionResponse = JSON.parse(responseText);
      console.log('Parsed response:', result);
      return result;
    } catch (error) {
      console.error('=== FETCH ERROR DETAILS ===');
      console.error('Error type:', error?.constructor?.name);
      console.error('Error message:', error instanceof Error ? error.message : String(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      // Check if it's a network error
      if (error instanceof TypeError) {
        console.error('This is a TypeError - likely a network connectivity issue');
        console.error('Possible causes:');
        console.error('1. CORS preflight request failed (OPTIONS method not supported)');
        console.error('2. Firewall blocking the request');
        console.error('3. Internet connectivity issue');
        console.error('4. Apps Script URL is incorrect');
        console.error('5. Apps Script deployment is not public');
      }

      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Request was aborted due to timeout');
      }
      
      // More specific error messages
      let errorMessage = 'Failed to submit report';
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        errorMessage = 'Network error: Could not connect to Google Apps Script. This might be due to CORS preflight issues. Please update your Google Apps Script code.';
      } else if (error instanceof Error && error.name === 'AbortError') {
        errorMessage = 'Request timeout: The submission took too long. Please try again.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      // Return a structured error response
      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  async testConnection(): Promise<{ success: boolean; message: string; details?: unknown }> {
    if (!this.baseUrl) {
      return {
        success: false,
        message: 'Apps Script URL not configured'
      };
    }

    try {
      console.log('Testing connection to:', this.baseUrl);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(this.baseUrl, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors',
      });
      
      clearTimeout(timeoutId);
      
      const responseText = await response.text();
      console.log('Test response:', responseText);
      
      return {
        success: response.ok,
        message: response.ok ? 'Connection successful' : `HTTP ${response.status}: ${response.statusText}`,
        details: {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: responseText.substring(0, 200) // First 200 chars
        }
      };
    } catch (error) {
      console.error('Connection test failed:', error);
      
      let message = 'Connection test failed';
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        message = 'Network error: Cannot reach Google Apps Script endpoint';
      } else if (error instanceof Error && error.name === 'AbortError') {
        message = 'Connection timeout';
      } else if (error instanceof Error) {
        message = error.message;
      }
      
      return {
        success: false,
        message,
        details: error
      };
    }
  }

  getConfiguredUrl(): string {
    return this.baseUrl;
  }

  isConfigured(): boolean {
    return !!this.baseUrl;
  }
}

export const reportService = new ReportService();