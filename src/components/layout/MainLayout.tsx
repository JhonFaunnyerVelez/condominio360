// src/components/layout/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import Layout from '../Layout';
import { useInactivityTimeout } from '../../hooks/useInactivityTimeout';

/**
 * Layout principal de la aplicación
 * Envuelve el contenido con el Layout (que incluye el Sidebar)
 */
export default function MainLayout() {
  // Activar detección de inactividad (cierra sesión después de 20 minutos)
  useInactivityTimeout();
  
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
