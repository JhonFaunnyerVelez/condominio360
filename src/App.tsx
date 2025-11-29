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
            {/* Aquí puedes agregar más rutas protegidas */}
            {/* <Route path="/leads" element={<LeadsPage />} /> */}
            {/* <Route path="/clientes" element={<ClientesPage />} /> */}
            {/* <Route path="/proyectos" element={<ProyectosPage />} /> */}
          </Route>
        </Route>

        {/* Redirigir cualquier ruta no encontrada al dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
