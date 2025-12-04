// src/modules/users/utils/userConverters.ts
import { Timestamp, serverTimestamp } from 'firebase/firestore';
import type { User, TemporaryUser, CreateUserInput } from '../types/UserTypes';

/**
 * Genera un ID temporal único para usuarios pendientes
 */
export function generateTempId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `TEMP_${timestamp}_${random}`;
}

/**
 * Obtiene el timestamp del servidor de Firestore
 */
export function getServerTimestamp() {
  return serverTimestamp();
}

/**
 * Sanitiza los datos del usuario eliminando campos undefined o vacíos
 */
export function sanitizeUserData<T extends Record<string, any>>(data: T): Partial<T> {
  const sanitized: any = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== '') {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Convierte CreateUserInput a TemporaryUser
 */
export function createUserInputToTemporaryUser(
  input: CreateUserInput
): Omit<TemporaryUser, 'tempId'> {
  const displayName = `${input.firstName} ${input.lastName}`;
  
  return {
    email: input.email.trim().toLowerCase(),
    displayName,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    photoURL: '',
    phone: input.phone?.trim() || '',
    position: input.position?.trim() || '',
    status: 'pending',
    role: input.role,
    permissions: {
      canCreateQuotes: input.role === 'administrador',
      canEditQuotes: input.role === 'administrador',
      canDeleteQuotes: input.role === 'administrador',
      canManageUsers: input.role === 'administrador',
      canViewReports: true,
      canManageProjects: input.role === 'administrador',
    },
    organizationId: input.organizationId,
    branch: input.branch?.trim() || '',
    department: input.department?.trim() || '',
    isFirstLogin: true,
    passwordConfigured: false,
    mustChangePassword: false,
    createdAt: getServerTimestamp() as any,
    createdBy: input.createdBy,
    updatedAt: getServerTimestamp() as any,
    updatedBy: input.createdBy,
  };
}

/**
 * Convierte TemporaryUser a User (para copiar al UID real)
 */
export function temporaryUserToUser(
  tempUser: TemporaryUser
): Omit<User, 'id'> {
  // Eliminar el campo tempId y agregar campos de activación
  const { tempId, ...userData } = tempUser;
  
  return {
    ...userData,
    status: 'active',
    passwordConfigured: true,
    isFirstLogin: false,
    updatedAt: getServerTimestamp() as any,
  };
}

/**
 * Valida formato de email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida fortaleza de contraseña
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Debe contener al menos una letra mayúscula');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Debe contener al menos una letra minúscula');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Debe contener al menos un número');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Convierte Timestamp de Firestore a Date
 */
export function timestampToDate(timestamp: Timestamp | Date): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return timestamp.toDate();
}
