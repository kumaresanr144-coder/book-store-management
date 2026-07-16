import client from './client';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types';

export const authApi = {
  login: (data: LoginRequest) =>
    client.post<AuthResponse>('/auth/login', data).then((res) => res.data),

  register: (data: RegisterRequest) =>
    client.post<AuthResponse>('/auth/register', data).then((res) => res.data),

  refresh: (refreshToken: string) =>
    client.post<{ access_token: string; refresh_token: string }>('/auth/refresh', {
      refresh_token: refreshToken,
    }).then((res) => res.data),

  getMe: () => client.get<User>('/auth/me').then((res) => res.data),

  updateProfile: (data: Partial<User>) =>
    client.put<User>('/auth/me', data).then((res) => res.data),
};
