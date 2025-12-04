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
  BookOpen,
  UserCog,
  Calendar,
  FileText,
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
  inConstruction?: boolean;
  badge?: 'MVP' | 'Segunda etapa';
}

// Orden del menú principal según requerimiento del usuario:
// Dashboard, Cotizaciones, Clientes, Servicios, Proyectos, Usuarios, Configuración
// El resto de módulos se mantienen después, marcados como MVP o Segunda etapa
const menuItems: MenuItem[] = [
  // Core MVP
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/', badge: 'MVP' },
  { id: 'cotizaciones', label: 'Cotizaciones', icon: Package, path: '/cotizaciones', inConstruction: true, badge: 'MVP' },
  { id: 'clients', label: 'Clientes', icon: Users, path: '/clientes', badge: 'MVP' },
  { id: 'services', label: 'Servicios', icon: Briefcase, path: '/servicios', badge: 'MVP' },
  { id: 'projects', label: 'Proyectos', icon: Zap, path: '/proyectos', badge: 'MVP' },
  { id: 'usuarios', label: 'Usuarios', icon: UserCog, path: '/usuarios', badge: 'MVP' },
  { id: 'settings', label: 'Configuración', icon: Settings, path: '/configuracion', badge: 'MVP' },

  // Segunda etapa
  { id: 'agenda', label: 'Agenda', icon: Calendar, path: '/agenda', inConstruction: true, badge: 'Segunda etapa' },
  { id: 'contratos', label: 'Contratos', icon: FileText, path: '/contratos', inConstruction: true, badge: 'Segunda etapa' },
  { id: 'cursos', label: 'Cursos', icon: BookOpen, path: '/cursos', inConstruction: true, badge: 'Segunda etapa' },
  { id: 'productos', label: 'Productos', icon: ShoppingCart, path: '/productos', inConstruction: true, badge: 'Segunda etapa' },
  { id: 'cuadrillas', label: 'Cuadrillas', icon: Truck, path: '/cuadrillas', inConstruction: true, badge: 'Segunda etapa' },
  { id: 'reports', label: 'Reportes', icon: BarChart3, path: '/reportes', inConstruction: true, badge: 'Segunda etapa' },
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
                    transition-all duration-200 font-medium relative
                    ${isActive
                      ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-lg shadow-primary/30'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md'
                    }
                    ${isCollapsed ? 'justify-center' : ''}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? '' : 'opacity-80'} flex-shrink-0`} />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="text-sm truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`ml-2 px-2 py-0.5 text-[10px] font-semibold rounded-full whitespace-nowrap flex-shrink-0 ${
                            item.badge === 'MVP'
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}
                        >
                          {item.badge === 'MVP' ? 'MVP' : 'Segunda etapa'}
                        </span>
                      )}
                    </div>
                  )}
                  {isCollapsed && item.badge && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full"></span>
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
