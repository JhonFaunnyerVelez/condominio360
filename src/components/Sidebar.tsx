import { useLocation, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config/branding';
import { useAuth } from '../contexts/AuthContext';
import DarkModeToggle from './DarkModeToggle';
import {
  LayoutDashboard,
  Users,
  Zap,
  Package,
  Briefcase,
  ShoppingCart,
  Truck,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  path: string;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'cotizaciones', label: 'Cotizaciones', icon: Package, path: '/cotizaciones' },
  { id: 'cursos', label: 'Cursos', icon: BookOpen, path: '/cursos' },
  { id: 'clients', label: 'Clientes', icon: Users, path: '/clientes' },
  { id: 'projects', label: 'Proyectos', icon: Zap, path: '/proyectos' },
  { id: 'services', label: 'Servicios', icon: Briefcase, path: '/servicios' },
  { id: 'productos', label: 'Productos', icon: ShoppingCart, path: '/productos' },
  { id: 'cuadrillas', label: 'Cuadrillas', icon: Truck, path: '/cuadrillas' },
  { id: 'reports', label: 'Reportes', icon: BarChart3, path: '/reportes' },
  { id: 'settings', label: 'Configuración', icon: Settings, path: '/configuracion' },
];

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <aside
      className={`
        ${isCollapsed ? 'w-20' : 'w-72'} 
        bg-slate-50 dark:bg-slate-900
        border-r border-slate-200 dark:border-slate-700
        transition-all duration-300 ease-in-out
        flex flex-col
        h-screen
        fixed left-0 top-0
        shadow-lg
      `}
    >
      {/* Header con Logo */}
      <div className="h-24 flex items-center justify-center px-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        {!isCollapsed ? (
          <div className="w-full flex items-center justify-center py-4">
            <img
              src={APP_CONFIG.logoPath}
              alt={APP_CONFIG.clientName}
              className="h-14 w-auto max-w-full object-contain"
            />
          </div>
        ) : (
          <img
            src={APP_CONFIG.logoPath}
            alt={APP_CONFIG.clientName}
            className="h-10 w-auto object-contain"
          />
        )}
      </div>

      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-28 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-full p-1.5 shadow-lg hover:shadow-xl transition-all hover:scale-110 hover:border-primary"
        aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        )}
      </button>

      {/* Menú de Navegación */}
      <nav className="flex-1 overflow-y-auto py-6 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigation(item.path)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl
                    transition-all duration-200 font-medium
                    ${isActive
                      ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-lg shadow-primary/30'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md'
                    }
                    ${isCollapsed ? 'justify-center' : ''}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? '' : 'opacity-80'}`} />
                  {!isCollapsed && (
                    <span className="text-sm">{item.label}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer con Dark Mode Toggle y Logout */}
      <div className="border-t border-slate-200 dark:border-slate-700 p-4 space-y-2 bg-white dark:bg-slate-800">
        {/* Dark Mode Toggle */}
        <div className={`flex ${isCollapsed ? 'justify-center' : 'justify-start px-3'}`}>
          <DarkModeToggle />
        </div>

        {/* User Info */}
        {!isCollapsed && (
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Sesión activa</p>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
              {useAuth().user?.email?.split('@')[0]}
            </p>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-xl
            text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20
            transition-all duration-200 group font-medium
            ${isCollapsed ? 'justify-center' : ''}
          `}
          title={isCollapsed ? 'Cerrar Sesión' : ''}
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          {!isCollapsed && (
            <span className="text-sm">Cerrar Sesión</span>
          )}
        </button>
      </div>
    </aside>
  );
}
