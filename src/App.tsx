// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { APP_CONFIG } from './config/branding';
import { useEffect } from 'react';

// Components
import ProtectedRoute from './components/layout/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CotizacionesPage from './pages/CotizacionesPage';
import CotizacionDetailPage from './pages/CotizacionDetailPage';
import CursosPage from './pages/CursosPage';
import ClientesPage from './pages/ClientesPage';
import ProyectosPage from './pages/ProyectosPage';
import ServiciosPage from './pages/ServiciosPage';
import ProductosPage from './pages/ProductosPage';
import CuadrillasPage from './pages/CuadrillasPage';
import ReportesPage from './pages/ReportesPage';
import ConfiguracionPage from './pages/ConfiguracionPage';

function App() {
  // Actualizar el título de la página
  useEffect(() => {
    document.title = APP_CONFIG.portalTitle;
  }, []);

  return (
    <Router>
      <Routes>
        {/* Ruta pública: Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* Rutas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/cotizaciones" element={<CotizacionesPage />} />
            <Route path="/cotizaciones/:id" element={<CotizacionDetailPage />} />
            <Route path="/cursos" element={<CursosPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/proyectos" element={<ProyectosPage />} />
            <Route path="/servicios" element={<ServiciosPage />} />
            <Route path="/productos" element={<ProductosPage />} />
            <Route path="/cuadrillas" element={<CuadrillasPage />} />
            <Route path="/reportes" element={<ReportesPage />} />
            <Route path="/configuracion" element={<ConfiguracionPage />} />
          </Route>
        </Route>

        {/* Redirigir cualquier ruta no encontrada al dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
