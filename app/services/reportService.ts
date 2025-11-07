import type { ChickenReport, ReportSubmissionResponse } from '../types/report';

class ReportService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || '';
  }

  async submitReport(report: ChickenReport, userId?: string): Promise<ReportSubmissionResponse> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured. Please set NEXT_PUBLIC_APPS_SCRIPT_URL in environment variables.');
    }

    // Add userId to report if provided
    const reportWithUser = {
      ...report,
      userId: userId || report.userId,
    };

    console.log('=== SUBMIT REPORT DEBUG ===');
    console.log('Target URL:', this.baseUrl);
    console.log('Report data:', reportWithUser);
    console.log('User agent:', navigator.userAgent);
    console.log('Current location:', window.location.href);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      // Use GET request with POST method parameter to avoid CORS preflight
      const params = new URLSearchParams();
      params.append('method', 'POST');
      params.append('data', JSON.stringify(reportWithUser));

      const url = `${this.baseUrl}?${params.toString()}`;

      const requestOptions = {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      };

      console.log('Request URL:', url);
      console.log('Request options:', requestOptions);
      console.log('Making fetch request...');

      const response = await fetch(url, requestOptions);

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

  async registerFarmer(lineUserId: string, farmName: string): Promise<{ success: boolean; message: string }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'REGISTER_FARMER');
      params.append('data', JSON.stringify({ lineUserId, farmName }));

      const url = `${this.baseUrl}?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      
      try {
        const result = JSON.parse(responseText);
        return result;
      } catch {
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error registering farmer:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to register farmer',
      };
    }
  }

  async getFarmName(lineUserId: string): Promise<{ success: boolean; farmName?: string; message?: string }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'GET_FARM_NAME');
      params.append('data', JSON.stringify({ lineUserId }));

      const url = `${this.baseUrl}?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      
      try {
        const result = JSON.parse(responseText);
        return result;
      } catch {
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error getting farm name:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get farm name',
      };
    }
  }

  async getReportHistory(lineUserId: string): Promise<{ 
    success: boolean; 
    reports?: unknown[]; 
    consecutiveDays?: number; 
    todayEggs?: { sizeS: number; sizeM: number; sizeL: number; damaged: number; total: number };
    farmName?: string;
    message?: string;
  }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    console.log('=== GET REPORT HISTORY DEBUG ===');
    console.log('Target URL:', this.baseUrl);
    console.log('User ID:', lineUserId);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'GET_HISTORY');
      params.append('data', JSON.stringify({ lineUserId }));

      const url = `${this.baseUrl}?${params.toString()}`;

      console.log('Request URL:', url);
      console.log('Making fetch request...');

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      console.log('Raw response:', responseText.substring(0, 500));

      try {
        const result = JSON.parse(responseText);
        console.log('Parsed result:', result);
        return result;
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        console.error('Response that failed to parse:', responseText);
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error getting report history:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to get report history';
      return {
        success: false,
        message: `Server error: ${errorMessage}`,
      };
    }
  }

  async getAllFarmers(): Promise<{ success: boolean; farmers?: unknown[]; message?: string }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'GET_ALL_FARMERS');

      const url = `${this.baseUrl}?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      
      try {
        const result = JSON.parse(responseText);
        return result;
      } catch {
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error getting all farmers:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get farmers list',
      };
    }
  }

  async updateFarmName(lineUserId: string, farmName: string): Promise<{ success: boolean; message: string }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'UPDATE_FARM_NAME');
      params.append('data', JSON.stringify({ lineUserId, farmName }));

      const url = `${this.baseUrl}?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      
      try {
        const result = JSON.parse(responseText);
        return result;
      } catch {
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error updating farm name:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update farm name',
      };
    }
  }

  async getUserInfo(lineUserId: string): Promise<{ success: boolean; userInfo?: unknown; message?: string }> {
    if (!this.baseUrl) {
      throw new Error('Apps Script URL not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      // Use GET request with parameters to avoid CORS issues
      const params = new URLSearchParams();
      params.append('method', 'GET_USER_INFO');
      params.append('data', JSON.stringify({ lineUserId }));

      const url = `${this.baseUrl}?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors' as RequestMode,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, response: ${errorText.substring(0, 200)}`);
      }

      const responseText = await response.text();
      
      try {
        const result = JSON.parse(responseText);
        return result;
      } catch {
        throw new Error(`Server returned invalid JSON. Response starts with: ${responseText.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Error getting user info:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get user info',
      };
    }
  }
}

export const reportService = new ReportService();