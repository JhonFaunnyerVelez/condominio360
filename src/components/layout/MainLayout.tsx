// src/components/layout/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import Layout from '../Layout';

/**
 * Layout principal de la aplicación
 * Envuelve el contenido con el Layout (que incluye el Sidebar)
 */
export default function MainLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
