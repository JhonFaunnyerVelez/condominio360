// src/modules/users/hooks/useCreatePassword.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerPassword } from '../services/userService';
import type { RegisterPasswordInput } from '../types/UserTypes';
import { validatePassword } from '../utils/userConverters';

interface UseCreatePasswordReturn {
  loading: boolean;
  error: string | null;
  passwordErrors: string[];
  handleCreatePassword: (input: RegisterPasswordInput) => Promise<void>;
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

  const handleCreatePassword = async (input: RegisterPasswordInput) => {
    setError(null);
    setPasswordErrors([]);

    // Validar contraseña
    const validation = validatePassword(input.password);
    if (!validation.isValid) {
      setPasswordErrors(validation.errors);
      setError('La contraseña no cumple con los requisitos de seguridad');
      return;
    }

    setLoading(true);

    try {
      const result = await registerPassword(input);

      if (result.success) {
        // Redirigir al dashboard después del registro exitoso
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
