export const API_CONFIG = {
  // Using local IP for mobile device access
  BASE_URL: 'http://192.168.0.109:3001', // Your computer's local IP - updated to 192.168.0.108
  ENDPOINTS: {
    SIGNUP: '/api/auth/register',  // Updated to match backend
    SIGNIN: '/api/auth/login',     // Updated to match backend
    LOGOUT: '/api/auth/logout',
    REFRESH_TOKEN: '/api/auth/refresh',
    GOALS: '/api/goals',           // New endpoint for goals
    CATEGORIES: '/api/categories', // New endpoint for categories
    SPENDING: '/api/spending',     // New endpoint for spending
    RECENT_TRANSACTIONS: '/api/spending/recent', // New endpoint for recent transactions
    CHART_DATA: '/api/chart-data', // Chart data points for finance chart
  },
  // Timeout for API requests (in milliseconds)
  TIMEOUT: 10000,
} as const;

export type ApiEndpoints = typeof API_CONFIG.ENDPOINTS;

// Debug helper to test different URLs
export const getTestUrls = () => [
  'http://localhost:3001',
  'http://localhost:5000',
  'http://localhost:8000',
  'http://localhost:8080',
  'http://localhost:4000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5000',
];
