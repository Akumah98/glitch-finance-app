import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_data';

type UserData = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export class TokenStorage {
  /**
   * Store authentication tokens
   * @param token Access token
   * @param refreshToken Optional refresh token
   */
  static async storeToken(token: string, refreshToken?: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      if (refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
      }
    } catch (error) {
      console.error('Error storing token:', error);
      throw error;
    }
  }

  /**
   * Alias for storeToken for backward compatibility
   */
  static async setToken(token: string, refreshToken?: string): Promise<void> {
    return this.storeToken(token, refreshToken);
  }

  /**
   * Get the stored access token
   */
  static async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  /**
   * Get the stored refresh token
   */
  /**
   * Remove all stored tokens and user data
   */
  static async removeToken(): Promise<void> {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_KEY)
      ]);
    } catch (error) {
      console.error('Error removing tokens:', error);
      throw error;
    }
  }

  /**
   * Store user data in secure storage
   * @param userData User data to store
   */
  static async storeUserData(userData: UserData): Promise<void> {
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('Error storing user data:', error);
      throw error;
    }
  }

  /**
   * Get stored user data
   */
  static async getUserData(): Promise<UserData | null> {
    try {
      const userData = await SecureStore.getItemAsync(USER_KEY);
      if (!userData) return null;
      
      const parsedData = JSON.parse(userData);
      // Basic validation of the parsed data
      if (
        parsedData && 
        typeof parsedData === 'object' &&
        'id' in parsedData &&
        'firstName' in parsedData &&
        'lastName' in parsedData &&
        'email' in parsedData
      ) {
        return parsedData as UserData;
      }
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  static async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }
}
