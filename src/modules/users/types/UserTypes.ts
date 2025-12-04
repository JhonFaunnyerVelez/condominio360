// src/modules/users/types/UserTypes.ts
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
  
  permissions: {
    canCreateQuotes?: boolean;
    canEditQuotes?: boolean;
    canDeleteQuotes?: boolean;
    canManageUsers?: boolean;
    canViewReports?: boolean;
    canManageProjects?: boolean;
  };
  
  organizationId: string;
  branch?: string;
  department?: string;
  
  isFirstLogin: boolean;
  passwordConfigured: boolean;
  mustChangePassword: boolean;
  
  createdAt: Timestamp | Date;
  createdBy: string;
  updatedAt: Timestamp | Date;
  updatedBy: string;
  lastLoginAt?: Timestamp | Date;
}

export interface TemporaryUser extends Omit<User, 'id'> {
  tempId: string;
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
  organizationId: string;
  createdBy: string;
}

export interface RegisterPasswordInput {
  email: string;
  password: string;
}

export interface RegisterPasswordResult {
  success: boolean;
  uid: string;
  message: string;
}
