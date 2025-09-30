// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'admin' | 'user';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  userId?: string;
  needsVerification?: boolean;
}

// Material Types
export interface Material {
  id: string;
  name: string;
  type: string;
  quantity: number;
  location: string;
  qrDataString: string;
  qrCodeData?: string;
  imageUrl?: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMaterialRequest {
  name: string;
  type: string;
  quantity: number;
  location: string;
  description?: string;
  imageUrl?: string;
}

// Rental Types
export interface Rental {
  id: string;
  materialId: string;
  materialName: string;
  userId: string;
  userName: string;
  quantity: number;
  requestDate: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'in-use' | 'returned' | 'rejected';
  notes?: string;
  returnDate?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRentalRequest {
  materialId: string;
  quantity: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

// Chat Types
export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface OTPVerificationForm {
  email: string;
  otp: string;
}

export interface ForgotPasswordForm {
  email: string;
}

export interface ResetPasswordForm {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// UI State Types
export interface LoadingState {
  [key: string]: boolean;
}

export interface ErrorState {
  [key: string]: string | null;
}
