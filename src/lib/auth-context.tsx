'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  nombre: string;
  rol: string;
  empresaId: string;
  empresa: {
    id: string;
    nombre: string;
    nit: string;
    planType: string;
    trialEndDate: string | null;
    isActive: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  checkSubscription: () => { isActive: boolean; daysRemaining: number | null };
  getToken: () => string | null;
}

interface RegisterData {
  empresa: {
    nombre: string;
    nit: string;
    email: string;
    telefono?: string;
    direccion?: string;
  };
  usuario: {
    nombre: string;
    email: string;
    password: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Verificar token al cargar
  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Error verifying auth:', error);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al iniciar sesión');
    }

    const data = await response.json();
    localStorage.setItem('token', data.token);
    setUser(data.user);
    router.push('/dashboard');
  };

  const register = async (data: RegisterData) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al registrar');
    }

    const result = await response.json();
    localStorage.setItem('token', result.token);
    setUser(result.user);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  const checkSubscription = useCallback(() => {
    if (!user?.empresa) {
      return { isActive: false, daysRemaining: null };
    }

    const { planType, trialEndDate, isActive } = user.empresa;

    if (!isActive) {
      return { isActive: false, daysRemaining: 0 };
    }

    // Planes de pago siempre activos
    if (planType === 'MICRO' || planType === 'ENTERPRISE') {
      return { isActive: true, daysRemaining: null };
    }

    // Verificar trial
    if (planType === 'TRIAL' && trialEndDate) {
      const endDate = new Date(trialEndDate);
      const now = new Date();
      const diffTime = endDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        isActive: diffDays > 0,
        daysRemaining: diffDays > 0 ? diffDays : 0
      };
    }

    return { isActive: true, daysRemaining: null };
  }, [user]);

  const getToken = () => {
    return localStorage.getItem('token');
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      checkSubscription,
      getToken
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
