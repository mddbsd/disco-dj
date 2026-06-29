import api from './api';
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types';

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>('/auth/login', data);
    return res.data;
  },

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>('/auth/register', data);
    return res.data;
  },

  async refreshToken(token: string): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>('/auth/refresh', {
      refreshToken: token,
    });
    return res.data;
  },
};
