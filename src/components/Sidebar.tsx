import { useLocation, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config/branding';
import { useAuth } from '../contexts/AuthContext';
import DarkModeToggle from './DarkModeToggle';
import DevelopmentIndicator from './DevelopmentIndicator';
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

interface NavItem {
  id: string;
  label: string;
  icon: any;
  path: string;
  inConstruction?: boolean;
  badge?: 'Entrega 1' | 'Entrega 2';
}

type MenuItem = NavItem;

// Orden del menú principal según requerimiento del usuario:
// Dashboard, Cotizaciones, Clientes, Servicios, Proyectos, Usuarios, Configuración
// El resto de módulos se mantienen después, marcados como MVP o Segunda etapa
const menuItems: MenuItem[] = [
  // Core MVP
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/', badge: 'Entrega 1' },
  { id: 'cotizaciones', label: 'Cotizaciones', icon: Package, path: '/cotizaciones', inConstruction: true, badge: 'Entrega 1' },
  { id: 'clients', label: 'Clientes', icon: Users, path: '/clientes', badge: 'Entrega 1' },
  { id: 'services', label: 'Servicios', icon: Briefcase, path: '/servicios', badge: 'Entrega 1' },
  { id: 'projects', label: 'Proyectos', icon: Zap, path: '/proyectos', badge: 'Entrega 1' },
  { id: 'productos', label: 'Productos', icon: ShoppingCart, path: '/productos', badge: 'Entrega 1' },
  { id: 'inventarios', label: 'Inventarios', icon: Package, path: '/inventarios', inConstruction: true, badge: 'Entrega 1' },
  { id: 'usuarios', label: 'Usuarios', icon: UserCog, path: '/usuarios', badge: 'Entrega 1' },
  { id: 'settings', label: 'Configuración', icon: Settings, path: '/configuracion', badge: 'Entrega 1' },

  // Segunda etapa
  { id: 'agenda', label: 'Agenda', icon: Calendar, path: '/agenda', inConstruction: true, badge: 'Entrega 2' },
  { id: 'contratos', label: 'Contratos', icon: FileText, path: '/contratos', inConstruction: true, badge: 'Entrega 2' },
  { id: 'cursos', label: 'Cursos', icon: BookOpen, path: '/cursos', inConstruction: true, badge: 'Entrega 2' },
  { id: 'cuadrillas', label: 'Cuadrillas', icon: Truck, path: '/cuadrillas', inConstruction: true, badge: 'Entrega 2' },
  { id: 'reports', label: 'Reportes', icon: BarChart3, path: '/reportes', inConstruction: true, badge: 'Entrega 2' },
];

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user, userProfile } = useAuth();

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

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => {
    // Hide usuarios menu for non-admin users
    if (item.id === 'usuarios' && user?.role !== 'administrador') {
      return false;
    }
    // Hide settings menu for non-admin users
    if (item.id === 'settings' && user?.role !== 'administrador') {
      return false;
    }
    return true;
  });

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
      <div className="flex flex-col items-center justify-center px-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-6">
        {!isCollapsed ? (
          <img
            src={APP_CONFIG.logoPath}
            alt={APP_CONFIG.clientName}
            className="h-20 w-auto max-w-full object-contain"
          />
        ) : (
          <img
            src={APP_CONFIG.logoPath}
            alt={APP_CONFIG.clientName}
            className="h-12 w-auto object-contain"
          />
        )}
      </div>

      {/* User Info Section */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
        {!isCollapsed ? (
          <div className="flex items-center gap-3">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={user?.displayName || 'Usuario'}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {user?.displayName || 'Usuario'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user?.email || 'Sin correo'}
              </p>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                {user?.role === 'administrador' ? 'Administrador' : 'Asesor'}
              </p>
              <DevelopmentIndicator className="mt-2" showText={true} />
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={user?.displayName || 'Usuario'}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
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
          {filteredMenuItems.map((item) => {
            const isActive = item.path === '/' 
              ? location.pathname === '/' || location.pathname === '' || location.pathname.startsWith('/dashboard')
              : location.pathname === item.path;
            
            // Debug para verificar la detección
            if (item.id === 'dashboard') {
              console.log('🔍 Dashboard Debug:', {
                pathname: location.pathname,
                itemPath: item.path,
                isActive,
                startsWith: location.pathname.startsWith('/dashboard')
              });
            }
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
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md bg-transparent dark:bg-transparent border border-gray-200/80 dark:border-gray-600/80 hover:border-gray-300 dark:hover:border-gray-500'
                    }
                    ${isCollapsed ? 'justify-center' : ''}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? '' : 'opacity-80'} flex-shrink-0`} />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="text-sm truncate">
                        {item.label}
                      </span>
                      {item.badge && (
                        <span
                          className={`ml-2 px-2 py-0.5 text-[10px] font-semibold rounded-full whitespace-nowrap flex-shrink-0 ${
                            item.badge === 'Entrega 1'
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}
                        >
                          {item.badge}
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

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-xl
            text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20
            transition-all duration-200 group font-medium
            border border-red-200/80 dark:border-red-800/80 hover:border-red-300 dark:hover:border-red-700
            bg-transparent dark:bg-transparent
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
