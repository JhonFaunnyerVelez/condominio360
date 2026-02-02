import { useState } from 'react';
import { Settings, Building2, Bell, Palette, Shield, Database, Briefcase } from 'lucide-react';
import BranchesSection from '../components/config/BranchesSection';
import CargosSection from '../components/config/CargosSection';

type ConfigTab = 'branches' | 'cargos' | 'general' | 'notifications' | 'appearance' | 'security' | 'data';

interface TabConfig {
  id: ConfigTab;
  label: string;
  icon: any;
  description: string;
}

const tabs: TabConfig[] = [
  {
    id: 'branches',
    label: 'Sucursales',
    icon: Building2,
    description: 'Gestiona las sucursales de tu organización',
  },
  {
    id: 'cargos',
    label: 'Cargos',
    icon: Briefcase,
    description: 'Gestiona los cargos disponibles',
  },
  {
    id: 'general',
    label: 'General',
    icon: Settings,
    description: 'Configuración general del sistema',
  },
  {
    id: 'notifications',
    label: 'Notificaciones',
    icon: Bell,
    description: 'Preferencias de notificaciones',
  },
  {
    id: 'appearance',
    label: 'Apariencia',
    icon: Palette,
    description: 'Personaliza la apariencia del portal',
  },
  {
    id: 'security',
    label: 'Seguridad',
    icon: Shield,
    description: 'Configuración de seguridad',
  },
  {
    id: 'data',
    label: 'Datos',
    icon: Database,
    description: 'Importar y exportar datos',
  },
];

export default function ConfiguracionPage() {
  const [activeTab, setActiveTab] = useState<ConfigTab>('branches');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'branches':
        return <BranchesSection />;
      case 'cargos':
        return <CargosSection />;
      case 'general':
        return <ComingSoonSection title="Configuración General" />;
      case 'notifications':
        return <ComingSoonSection title="Notificaciones" />;
      case 'appearance':
        return <ComingSoonSection title="Apariencia" />;
      case 'security':
        return <ComingSoonSection title="Seguridad" />;
      case 'data':
        return <ComingSoonSection title="Gestión de Datos" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-gray-100 to-gray-600 dark:from-gray-900 dark:via-gray-800 dark:to-gray-950 rounded-lg shadow-sm border border-gray-300 dark:border-gray-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <Settings className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Configuración
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Personaliza y configura tu portal condominio360
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Tab Navigation */}
        <div className="border-b-2 border-gray-200 dark:border-gray-700 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
          <nav className="flex overflow-x-auto scrollbar-hide -mb-0.5" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group relative flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap
                    transition-all duration-200 ease-in-out border-b-2
                    ${isActive
                      ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400 bg-white dark:bg-gray-800 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-100 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-white/50 dark:hover:bg-gray-800/50'
                    }
                  `}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className={`w-5 h-5 transition-all duration-200 ${isActive ? 'scale-110 text-blue-600 dark:text-blue-400' : 'group-hover:scale-105'}`} />
                  <span className="relative">
                    {tab.label}
                    {/* Subtle glow effect on active */}
                    {isActive && (
                      <span className="absolute -inset-1 bg-blue-500/10 dark:bg-blue-400/10 blur-sm -z-10 rounded"></span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6 min-h-[400px]">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}

function ComingSoonSection({ title }: { title: string }) {
  return (
    <div className="text-center py-12">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
        <Settings className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400">
        Esta sección estará disponible próximamente
      </p>
    </div>
  );
}
