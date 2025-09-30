import axios, { AxiosInstance, AxiosResponse } from 'axios';
import Cookies from 'js-cookie';
import { 
  AuthResponse, 
  User, 
  Material, 
  Rental, 
  Message,
  CreateMaterialRequest,
  CreateRentalRequest,
  ApiResponse,
  PaginatedResponse
} from '@/types';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5007/api';
    
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearAuth();
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Token management
  private getToken(): string | null {
    return Cookies.get('auth_token') || null;
  }

  private setToken(token: string): void {
    Cookies.set('auth_token', token, { expires: 30, secure: true, sameSite: 'strict' });
  }

  private clearAuth(): void {
    Cookies.remove('auth_token');
    Cookies.remove('user_data');
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', {
        email,
        password,
      });
      
      if (response.data.success && response.data.token) {
        this.setToken(response.data.token);
        if (response.data.user) {
          Cookies.set('user_data', JSON.stringify(response.data.user), { expires: 30 });
        }
      }
      
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }): Promise<AuthResponse> {
    try {
      const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/register', userData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  }

  async verifyOTP(email: string, otp: string): Promise<AuthResponse> {
    try {
      const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/verify-otp', {
        email,
        otp,
      });
      
      if (response.data.success && response.data.token) {
        this.setToken(response.data.token);
        if (response.data.user) {
          Cookies.set('user_data', JSON.stringify(response.data.user), { expires: 30 });
        }
      }
      
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'OTP verification failed');
    }
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/auth/forgot-password', {
        email,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Password reset request failed');
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/password/reset-password', {
        token,
        newPassword,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Password reset failed');
    }
  }

  async logout(): Promise<void> {
    this.clearAuth();
  }

  // Material endpoints
  async getMaterials(page = 1, limit = 10, search?: string): Promise<PaginatedResponse<Material>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
      });
      
      const response: AxiosResponse<PaginatedResponse<Material>> = await this.api.get(
        `/materials?${params}`
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch materials');
    }
  }

  async getMaterial(id: string): Promise<ApiResponse<Material>> {
    try {
      const response: AxiosResponse<ApiResponse<Material>> = await this.api.get(`/materials/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch material');
    }
  }

  async createMaterial(materialData: CreateMaterialRequest): Promise<ApiResponse<Material>> {
    try {
      const response: AxiosResponse<ApiResponse<Material>> = await this.api.post('/materials', materialData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create material');
    }
  }

  async updateMaterial(id: string, materialData: Partial<CreateMaterialRequest>): Promise<ApiResponse<Material>> {
    try {
      const response: AxiosResponse<ApiResponse<Material>> = await this.api.put(`/materials/${id}`, materialData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update material');
    }
  }

  async deleteMaterial(id: string): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.delete(`/materials/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete material');
    }
  }

  // Rental endpoints
  async getRentals(page = 1, limit = 10, status?: string): Promise<PaginatedResponse<Rental>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(status && { status }),
      });
      
      const response: AxiosResponse<PaginatedResponse<Rental>> = await this.api.get(
        `/rentals?${params}`
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch rentals');
    }
  }

  async createRental(rentalData: CreateRentalRequest): Promise<ApiResponse<Rental>> {
    try {
      const response: AxiosResponse<ApiResponse<Rental>> = await this.api.post('/rentals', rentalData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create rental request');
    }
  }

  async updateRentalStatus(id: string, status: string, notes?: string): Promise<ApiResponse<Rental>> {
    try {
      const response: AxiosResponse<ApiResponse<Rental>> = await this.api.put(`/rentals/${id}`, {
        status,
        notes,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update rental status');
    }
  }

  // Admin endpoints
  async getUsers(page = 1, limit = 10): Promise<PaginatedResponse<User>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      const response: AxiosResponse<PaginatedResponse<User>> = await this.api.get(
        `/admin/users?${params}`
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  }

  async approveRental(id: string, notes?: string): Promise<ApiResponse<Rental>> {
    try {
      const response: AxiosResponse<ApiResponse<Rental>> = await this.api.put(`/admin/rentals/${id}/approve`, {
        notes,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to approve rental');
    }
  }

  // Chat endpoints
  async getMessages(userId: string): Promise<ApiResponse<Message[]>> {
    try {
      const response: AxiosResponse<ApiResponse<Message[]>> = await this.api.get(`/chat/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch messages');
    }
  }

  async sendMessage(receiverId: string, message: string): Promise<ApiResponse<Message>> {
    try {
      const response: AxiosResponse<ApiResponse<Message>> = await this.api.post('/chat', {
        receiverId,
        message,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send message');
    }
  }

  // File upload
  async uploadFile(file: File): Promise<ApiResponse<{ url: string }>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response: AxiosResponse<ApiResponse<{ url: string }>> = await this.api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'File upload failed');
    }
  }

  // Utility methods
  getCurrentUser(): User | null {
    const userData = Cookies.get('user_data');
    return userData ? JSON.parse(userData) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }
}

export const apiService = new ApiService();
export default apiService;
