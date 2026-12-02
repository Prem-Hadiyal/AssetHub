
import api from './api';
import type {
  ApiResponse,
  AuthResponse,
  LoginRequest,
} from '../types/auth';

const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials,
    );

    return response.data.data;
  },
};

export default authService;
