// src/modules/auth/hooks/useLogin.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import type { LoginCredentials } from '../types/AuthTypes';

interface UseLoginReturn {
  loading: boolean;
  error: string | null;
  handleLogin: (credentials: LoginCredentials) => Promise<void>;
  clearError: () => void;
}

export function useLogin(): UseLoginReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (credentials: LoginCredentials) => {
    setError(null);
    setLoading(true);

    try {
      const result = await login(credentials);

      if (result.success) {
        // Login exitoso, redirigir al dashboard
        navigate('/', { replace: true });
      } else if (result.requiresPasswordSetup && result.email) {
        // Usuario temporal encontrado, redirigir a crear contraseña
        navigate(`/create-password?email=${encodeURIComponent(result.email)}`, {
          replace: true,
        });
      } else if (result.error) {
        // Error de autenticación
        setError(result.error);
      }
    } catch (err: any) {
      console.error('Error en handleLogin:', err);
      setError(err.message || 'Error inesperado al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    loading,
    error,
    handleLogin,
    clearError,
  };
}
