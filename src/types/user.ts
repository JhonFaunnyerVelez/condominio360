// src/types/user.ts
import { Timestamp } from 'firebase/firestore';

export type UserRole = 'administrador' | 'asesor';
export type UserStatus = 'active' | 'inactive' | 'pending';

export interface User {
  id: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  photoURL?: string;
  phone?: string;
  position?: string;
  status: UserStatus;
  role: UserRole;
  
  // Permisos específicos (para futuro)
  permissions: {
    canCreateQuotes?: boolean;
    canEditQuotes?: boolean;
    canDeleteQuotes?: boolean;
    canManageUsers?: boolean;
    canViewReports?: boolean;
    canManageProjects?: boolean;
  };
  
  // Organización
  organizationId: string;
  branch?: string;
  department?: string;
  
  // Configuración de cuenta
  isFirstLogin: boolean;
  passwordConfigured: boolean;
  mustChangePassword: boolean;
  authUid?: string; // UID de Firebase Auth (se asigna cuando el usuario crea su contraseña)
  
  // Metadata
  createdAt: Timestamp | string;
  createdBy: string;
  updatedAt: Timestamp | string;
  updatedBy: string;
  lastLoginAt?: Timestamp | string;
  
  // Campos adicionales para futuro
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  hireDate?: Timestamp | string;
  birthDate?: Timestamp | string;
  notes?: string;
}

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  position?: string;
  phone?: string;
  branch?: string;
  department?: string;
}

export interface UpdateUserInput {
  displayName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  position?: string;
  role?: UserRole;
  status?: UserStatus;
  branch?: string;
  department?: string;
  permissions?: User['permissions'];
}
