// src/pages/HomePage.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Página de inicio que redirige según el rol del usuario:
 * - Administrador -> Dashboard (/)
 * - Asesor -> Cotizaciones (/cotizaciones)
 */
export default function HomePage() {
  const navigate = useNavigate();
  const { userProfile, loading } = useAuth();

  useEffect(() => {
    if (!loading && userProfile) {
      // Redirigir según el rol del usuario
      if (userProfile.role === 'administrador') {
        navigate('/dashboard', { replace: true });
      } else if (userProfile.role === 'asesor') {
        navigate('/cotizaciones', { replace: true });
      } else {
        // Para otros roles, ir al dashboard por defecto
        navigate('/dashboard', { replace: true });
      }
    }
  }, [userProfile, loading, navigate]);

  // Mostrar loading mientras se determina la redirección
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Redirigiendo...</p>
      </div>
    </div>
  );
}
