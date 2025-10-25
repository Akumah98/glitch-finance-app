import { API_CONFIG } from './apiConfig';
import { TokenStorage } from './tokenStorage';

export interface GoalsData {
  weeklyGoal: number;
  monthlyGoal: number;
  yearlyGoal: number;
}

export interface GoalsResponse {
  success: boolean;
  message: string;
  goals?: GoalsData;
}

class GoalsService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  private async getStoredToken(): Promise<string | null> {
    return await TokenStorage.getToken();
  }

  // Save user goals to the database
  async saveGoals(goalsData: GoalsData): Promise<GoalsResponse> {
    try {
      const token = await this.getStoredToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.GOALS}`;
      console.log('=== Save Goals Attempt ===');
      console.log('Using server URL:', this.baseURL);
      console.log('Goals endpoint:', url);
      console.log('Saving goals data:', goalsData);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          weeklyGoal: Number(goalsData.weeklyGoal) || 0,
          monthlyGoal: Number(goalsData.monthlyGoal) || 0,
          yearlyGoal: Number(goalsData.yearlyGoal) || 0,
        }),
        signal: controller.signal,
      });

      // Get the response text first
      const responseText = await response.text();
      console.log('Save goals response status:', response.status);
      console.log('Raw response:', responseText);

      clearTimeout(timeoutId);

      // Parse the response text as JSON
      let data: GoalsResponse;
      try {
        data = responseText ? JSON.parse(responseText) : { success: false, message: 'Empty response from server' };
      } catch (e) {
        console.error('Failed to parse response as JSON:', responseText);
        throw { success: false, message: 'Invalid server response' };
      }

      if (!response.ok) {
        console.error('Save goals failed with status:', response.status, 'Message:', data.message);
        throw {
          success: false,
          message: data.message || `Server error: ${response.status} ${response.statusText}`
        };
      }

      console.log('Goals saved successfully, response data:', JSON.stringify(data, null, 2));

      // Ensure we have a valid response structure
      if (!data.success) {
        console.log('Response marked as not successful, but status is 200. Adjusting success flag.');
        data.success = true;
      }

      return data;
    } catch (error) {
      console.error('=== Save Goals Error ===');

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            message: `Request timeout after ${API_CONFIG.TIMEOUT}ms. Server may not be running.`
          };
        }
        return { success: false, message: error.message };
      }
      return {
        success: false,
        message: 'Network request failed. Check if your backend server is running.'
      };
    }
  }

  // Get user goals from the database
  async getGoals(): Promise<GoalsResponse> {
    try {
      const token = await this.getStoredToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.GOALS}`;
      console.log('=== Get Goals Attempt ===');
      console.log('Using server URL:', this.baseURL);
      console.log('Goals endpoint:', url);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      // Get the response text first
      const responseText = await response.text();
      console.log('Get goals response status:', response.status);
      console.log('Raw response:', responseText);

      clearTimeout(timeoutId);

      // Parse the response text as JSON
      let data: GoalsResponse;
      try {
        data = responseText ? JSON.parse(responseText) : { success: false, message: 'Empty response from server' };
      } catch (e) {
        console.error('Failed to parse response as JSON:', responseText);
        throw { success: false, message: 'Invalid server response' };
      }

      if (!response.ok) {
        console.error('Get goals failed with status:', response.status, 'Message:', data.message);
        throw {
          success: false,
          message: data.message || `Server error: ${response.status} ${response.statusText}`
        };
      }

      console.log('Goals retrieved successfully, response data:', JSON.stringify(data, null, 2));

      // Ensure we have a valid response structure
      if (!data.success) {
        console.log('Response marked as not successful, but status is 200. Adjusting success flag.');
        data.success = true;
      }

      return data;
    } catch (error) {
      console.error('=== Get Goals Error ===');

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            message: `Request timeout after ${API_CONFIG.TIMEOUT}ms. Server may not be running.`
          };
        }
        return { success: false, message: error.message };
      }
      return {
        success: false,
        message: 'Network request failed. Check if your backend server is running.'
      };
    }
  }
}

export const goalsService = new GoalsService();
