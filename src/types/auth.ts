// src/types/auth.ts

/**
 * Contexto del usuario con información de la organización
 */
export interface UserContext {
  uid: string;
  email: string;
  organizationId: string;
  role: 'admin' | 'user' | 'viewer' | 'administrador' | 'asesor';
  displayName?: string;
  photoURL?: string;
}

/**
 * Perfil de usuario almacenado en Firestore
 */
export interface UserProfile {
  id: string;
  organizationId: string;
  role: 'admin' | 'user' | 'viewer' | 'administrador' | 'asesor';
  displayName?: string;
  photoURL?: string;
  email?: string;
  createdAt?: any;
  updatedAt?: any;
}

/**
 * Tipo del contexto de autenticación
 */
export interface AuthContextType {
  user: UserContext | null;
  userProfile?: any;
  needsPasswordSetup?: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
