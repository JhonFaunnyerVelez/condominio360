// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { getUserProfile } from '../services/firestoreService';
import type { AuthContextType, UserContext } from '../types/auth';

const AuthContext = createContext<AuthContextType>({
  user: null,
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 Escuchar cambios en el estado de autenticación de Firebase
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log('🔑 Usuario autenticado - UID:', firebaseUser.uid);
          console.log('📧 Email:', firebaseUser.email);
          
          // 📥 Cargar el perfil del usuario desde Firestore
          const userProfile = await getUserProfile(firebaseUser.uid);
          
          // ✅ Construir el UserContext con datos de Firestore
          const userContext: UserContext = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            organizationId: userProfile.organizationId,
            role: userProfile.role || 'viewer',
            displayName: userProfile.displayName || firebaseUser.displayName || undefined,
            photoURL: userProfile.photoURL || firebaseUser.photoURL || undefined,
          };
          
          console.log('✅ Perfil cargado:', userContext);
          setUser(userContext);
        } catch (error) {
          console.error('❌ Error al cargar el perfil del usuario:', error);
          console.error('💡 Solución: Crear documento en Firestore en users/' + firebaseUser.uid);
          console.error('📝 Campos requeridos: organizationId, role, email, displayName');
          
          // Si hay error al cargar el perfil, cerrar sesión
          await firebaseSignOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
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

  const value: AuthContextType = {
    user,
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
