import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthContext } from './auth-context';
import { useToast } from '../hooks/useToast';
import {
  apiRequest,
  clearToken,
  getToken,
  setAuthFailureHandler,
  setToken as storeToken,
} from '../lib/api';

function sessionEndedMessage(error) {
  if (error?.code === 'ACCOUNT_BANNED') {
    return 'This account has been banned. Please contact an admin.';
  }
  if (error?.code === 'TOKEN_EXPIRED') {
    return 'Your session has expired. Please log in again.';
  }
  return 'Your session has ended. Please log in again.';
}

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [token, setToken] = useState(() => getToken());
  const sessionRef = useRef(Boolean(token));

  const endSession = useCallback(
    (message) => {
      if (!sessionRef.current) return false;
      sessionRef.current = false;
      clearToken();
      setToken(null);
      queryClient.clear();
      if (message) toast.error(message);
      return true;
    },
    [queryClient, toast],
  );

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const data = await apiRequest('/auth/me');
      if (!data?.user) throw new Error('Session response missing user');
      return data.user;
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    setAuthFailureHandler((error) => {
      endSession(sessionEndedMessage(error));
    });
    return () => setAuthFailureHandler(null);
  }, [endSession]);

  const startSession = useCallback(
    (data) => {
      storeToken(data.token);
      sessionRef.current = true;
      setToken(data.token);
      queryClient.setQueryData(['auth', 'me'], data.user);
      return data.user;
    },
    [queryClient],
  );

  const login = useCallback(
    async ({ email, password }) => {
      const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
      return startSession(data);
    },
    [startSession],
  );

  const register = useCallback(
    async (payload) => {
      const data = await apiRequest('/auth/register', { method: 'POST', body: payload });
      return startSession(data);
    },
    [startSession],
  );

  const logout = useCallback(() => {
    if (endSession()) {
      toast.success('You have been logged out.');
    }
  }, [endSession, toast]);

  const status = !token
    ? 'unauthenticated'
    : meQuery.data
      ? 'authenticated'
      : meQuery.isError
        ? 'unauthenticated'
        : 'loading';

  const user = token && meQuery.data ? meQuery.data : null;

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
