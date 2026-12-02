import { useState, type ReactNode } from 'react';

import authService from '../services/authService';
import type { AuthUser, LoginRequest } from '../types/auth';
import { AuthContext } from './authContextDefinition';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem('assethub_user');

    if (!storedUser) return null;

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem('assethub_user');
      localStorage.removeItem('assethub_token');
      return null;
    }
  });

  const login = async (credentials: LoginRequest) => {
    const response = await authService.login(credentials);

    localStorage.setItem('assethub_token', response.token);

    const userData: AuthUser = {
      id: response.id,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      department: response.department,
      role: response.role,
    };

    localStorage.setItem('assethub_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('assethub_token');
    localStorage.removeItem('assethub_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}