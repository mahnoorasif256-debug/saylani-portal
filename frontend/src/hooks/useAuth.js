import { useState, useCallback } from 'react';
import { authService } from '../services/portalService.js';
import { clearAuthToken, setAuthToken } from '../services/api.js';
import { disconnectSocket } from '../services/socket.js';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const login = useCallback(async ({ email, password }) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const response = await authService.login({ email, password });
      if (response?.token && response?.user) {
        setAuthToken(response.token);
        setUser(response.user);
        return { ok: true, user: response.user };
      }
      throw new Error('Invalid response from authentication server.');
    } catch (error) {
      setAuthError(error.message || 'Sign in failed. Please check your credentials.');
      return { ok: false, error };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const response = await authService.register(payload);
      if (response?.token && response?.user) {
        setAuthToken(response.token);
        setUser(response.user);
        return { ok: true, user: response.user };
      }
      throw new Error('Invalid response from authentication server.');
    } catch (error) {
      setAuthError(error.message || 'Account creation failed.');
      return { ok: false, error };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    disconnectSocket();
    setAuthError('');
    setUser(null);
  }, []);

  return {
    user,
    authLoading,
    authError,
    setAuthError,
    login,
    register,
    logout,
  };
}
