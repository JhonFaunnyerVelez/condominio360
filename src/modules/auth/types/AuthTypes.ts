// src/modules/auth/types/AuthTypes.ts
import { Timestamp } from 'firebase/firestore';

export type UserRole = 'administrador' | 'asesor';
export type UserStatus = 'active' | 'inactive' | 'pending';

export interface User {
  id: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  passwordConfigured: boolean;
  organizationId: string;
  photoURL?: string;
  phone?: string;
  position?: string;
  branch?: string;
  department?: string;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  createdBy?: string;
  updatedBy?: string;
}

export interface TempUser {
  tempId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: 'pending';
  passwordConfigured: false;
  organizationId: string;
  phone?: string;
  position?: string;
  branch?: string;
  department?: string;
  createdAt: Timestamp | Date;
  createdBy: string;
}

export interface CreateTempUserInput {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId: string;
  createdBy: string;
  phone?: string;
  position?: string;
  branch?: string;
  department?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CreatePasswordInput {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthError {
  code: string;
  message: string;
}

export interface LoginResult {
  success: boolean;
  requiresPasswordSetup?: boolean;
  email?: string;
  error?: string;
}

export interface CreatePasswordResult {
  success: boolean;
  uid: string;
  message: string;
}
