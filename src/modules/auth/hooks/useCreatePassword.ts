// src/modules/auth/hooks/useCreatePassword.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPassword, validatePassword } from '../services/authService';
import type { CreatePasswordInput } from '../types/AuthTypes';

interface UseCreatePasswordReturn {
  loading: boolean;
  error: string | null;
  passwordErrors: string[];
  handleCreatePassword: (input: CreatePasswordInput) => Promise<void>;
  validatePasswordStrength: (password: string) => boolean;
  clearError: () => void;
}

export function useCreatePassword(): UseCreatePasswordReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const navigate = useNavigate();

  const validatePasswordStrength = (password: string): boolean => {
    const validation = validatePassword(password);
    setPasswordErrors(validation.errors);
    return validation.isValid;
  };

  const handleCreatePassword = async (input: CreatePasswordInput) => {
    setError(null);
    setPasswordErrors([]);

    // Validar contraseña
    const validation = validatePassword(input.password);
    if (!validation.isValid) {
      setPasswordErrors(validation.errors);
      setError('La contraseña no cumple con los requisitos de seguridad');
      return;
    }

    // Validar que coincidan
    if (input.password !== input.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      const result = await createPassword(input);

      if (result.success) {
        // Contraseña creada, redirigir al dashboard
        // El usuario ya está autenticado automáticamente
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      console.error('Error al crear contraseña:', err);
      setError(err.message || 'Error al crear la contraseña');
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
    setPasswordErrors([]);
  };

  return {
    loading,
    error,
    passwordErrors,
    handleCreatePassword,
    validatePasswordStrength,
    clearError,
  };
}
