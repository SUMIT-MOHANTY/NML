import axios from 'axios';

// Define types
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export interface AuthError {
  error: string;
}

const API_URL = '/api/auth';

// Create axios instance with base configuration
const authApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  /**
   * Register a new user
   * @param userData - User registration data
   * @returns Promise with user data
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await authApi.post<RegisterResponse>('/register', userData);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        // Handle specific error responses
        if (error.response.status === 409) {
          throw new Error('This email is already registered');
        }
        if (error.response.data && error.response.data.detail) {
          throw new Error(error.response.data.detail);
        }
      }
      throw new Error('Registration failed. Please try again later.');
    }
  },

  /**
   * Log in an existing user
   * @param credentials - Login credentials
   * @returns Promise with authentication data
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await authApi.post<LoginResponse>('/login', credentials);
      // Store token in localStorage
      localStorage.setItem('authToken', response.data.token);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        if (error.response.status === 401) {
          throw new Error('Invalid email or password');
        }
        if (error.response.data && error.response.data.detail) {
          throw new Error(error.response.data.detail);
        }
      }
      throw new Error('Login failed. Please try again later.');
    }
  },

  /**
   * Log out the current user
   */
  logout(): void {
    localStorage.removeItem('authToken');
  },

  /**
   * Get the stored authentication token
   * @returns Auth token if it exists
   */
  getToken(): string | null {
    return localStorage.getItem('authToken');
  },
};

export default authService;
