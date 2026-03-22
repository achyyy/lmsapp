import api from './apiClient';
import { useAuthStore } from '@/store/authStore';

export async function register(name: string, email: string, password: string) {
  const { data } = await api.post('/auth/register', { name, email, password });
  useAuthStore.getState().login({
    user: data.user,
    accessToken: data.accessToken,
  });
  return data;
}

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  useAuthStore.getState().login({
    user: data.user,
    accessToken: data.accessToken,
  });
  return data;
}

export async function logout() {
  try {
    await api.post('/auth/logout');
  } finally {
    useAuthStore.getState().logout();
  }
}
