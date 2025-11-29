// src/components/layout/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Componente de ruta protegida
 * - Muestra un spinner mientras se carga el estado de autenticación
 * - Redirige a /login si el usuario no está autenticado
 * - Renderiza el contenido protegido si el usuario está autenticado
 */
export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // 🔄 Mostrar spinner mientras carga
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // 🚫 Redirigir a login si no hay usuario
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Renderizar contenido protegido
  return <Outlet />;
}
