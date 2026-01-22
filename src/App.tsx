// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { APP_CONFIG } from './config/branding';
import { useEffect } from 'react';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';

// Pages
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import CotizacionesPage from './pages/CotizacionesPage';
import CotizacionDetailPage from './pages/CotizacionDetailPage';
import AgendaPage from './pages/AgendaPage';
import ContratosPage from './pages/ContratosPage';
import CursosPage from './pages/CursosPage';
import ClientesPage from './pages/ClientesPage';
import ProyectosPage from './pages/ProyectosPage';
import ServiciosPage from './pages/ServiciosPage';
import ProductosPage from './pages/ProductosPage';
import CuadrillasPage from './pages/CuadrillasPage';
import ReportesPage from './pages/ReportesPage';
import ConfiguracionPage from './pages/ConfiguracionPage';
import Users from './pages/Users';
import SetupPasswordPage from './pages/SetupPasswordPage';
import CreatePasswordPage from './pages/CreatePasswordPage';
import InventariosPage from './pages/InventariosPage';
import ProductQuotationsPage from './pages/ProductQuotationsPage';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { needsPasswordSetup, userProfile, loading } = useAuth();
  
  // Actualizar el título de la página
  useEffect(() => {
    document.title = APP_CONFIG.portalTitle;
  }, []);
  
  // Mostrar pantalla de configuración de contraseña si es necesario
  if (!loading && needsPasswordSetup && userProfile) {
    return <SetupPasswordPage />;
  }

  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/create-password" element={<CreatePasswordPage />} />

        {/* Rutas protegidas */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cotizaciones" element={<CotizacionesPage />} />
            <Route path="/cotizaciones/:id" element={<CotizacionDetailPage />} />
            <Route path="/cotizaciones-productos" element={<ProductQuotationsPage />} />
            <Route path="/agenda" element={<AgendaPage />} />
            <Route path="/contratos" element={<ContratosPage />} />
            <Route path="/cursos" element={<CursosPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/proyectos" element={<ProyectosPage />} />
            <Route path="/servicios" element={<ServiciosPage />} />
            <Route path="/productos" element={<ProductosPage />} />
            <Route path="/inventarios" element={<InventariosPage />} />
            <Route path="/cuadrillas" element={<CuadrillasPage />} />
            <Route path="/reportes" element={<ReportesPage />} />
            <Route path="/configuracion" element={
              <ProtectedRoute adminOnly>
                <ConfiguracionPage />
              </ProtectedRoute>
            } />
            <Route path="/usuarios" element={
              <ProtectedRoute adminOnly>
                <Users />
              </ProtectedRoute>
            } />
        </Route>

        {/* Rutas protegidas sin layout para redirección */}
        <Route path="/" element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        } />

        {/* Redirigir cualquier ruta no encontrada a la página de inicio */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
