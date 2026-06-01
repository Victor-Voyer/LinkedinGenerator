import { useCallback } from 'react';
import api from '../lib/axios';
import useStore from '../store';

export function useAuth() {
  const { user, token, setAuth, logout } = useStore();

  const register = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/register', { email, password });
    setAuth(data.user, data.token);
    return data;
  }, [setAuth]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    setAuth(data.user, data.token);
    return data;
  }, [setAuth]);

  const fetchMe = useCallback(async () => {
    const { data } = await api.get('/api/auth/me');
    setAuth(data.user, token);
    return data.user;
  }, [setAuth, token]);

  const updatePassword = useCallback(async (currentPassword, newPassword) => {
    const { data } = await api.patch('/api/auth/password', { currentPassword, newPassword });
    return data;
  }, []);

  return { user, token, register, login, logout, fetchMe, updatePassword, isAuthenticated: !!token };
}
