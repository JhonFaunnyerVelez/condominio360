// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { syncUserProfile, updateLastLogin } from '../services/usersService';
import type { AuthContextType, UserContext } from '../types/auth';
import type { User } from '../types/user';

const AuthContext = createContext<AuthContextType & { userProfile: User | null; needsPasswordSetup: boolean }>({
  user: null,
  userProfile: null,
  needsPasswordSetup: false,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

/**
 * Hook personalizado para acceder al contexto de autenticación
 * Uso: const { user, loading, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Proveedor del contexto de autenticación
 * Maneja el estado de autenticación y carga el perfil del usuario desde Firestore
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserContext | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 Escuchar cambios en el estado de autenticación de Firebase
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log('🔑 Usuario autenticado - UID:', firebaseUser.uid);
          console.log('📧 Email:', firebaseUser.email);
          
          // 📥 Sincronizar perfil del usuario (crea si no existe)
          const fullProfile = await syncUserProfile(
            firebaseUser.uid,
            firebaseUser.email || '',
            firebaseUser.displayName || undefined
          );
          
          setUserProfile(fullProfile);
          
          // Verificar si necesita configurar contraseña
          if (fullProfile.isFirstLogin && !fullProfile.passwordConfigured) {
            setNeedsPasswordSetup(true);
            setUser(null); // No permitir acceso hasta configurar contraseña
          } else {
            // ✅ Construir el UserContext con datos de Firestore
            const userContext: UserContext = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              organizationId: fullProfile.organizationId,
              role: fullProfile.role || 'viewer',
              displayName: fullProfile.displayName || firebaseUser.displayName || undefined,
              photoURL: fullProfile.photoURL || firebaseUser.photoURL || undefined,
            };
            
            console.log('✅ Perfil cargado:', userContext);
            setUser(userContext);
            setNeedsPasswordSetup(false);
            
            // Actualizar último login
            await updateLastLogin(firebaseUser.uid);
          }
        } catch (error) {
          console.error('❌ Error al cargar el perfil del usuario:', error);
          
          // Si hay error al cargar el perfil, cerrar sesión
          await firebaseSignOut(auth);
          setUser(null);
          setUserProfile(null);
          setNeedsPasswordSetup(false);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setNeedsPasswordSetup(false);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Función de inicio de sesión
   */
  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // El estado se actualizará automáticamente vía onAuthStateChanged
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  /**
   * Función de cierre de sesión
   */
  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    needsPasswordSetup,
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
