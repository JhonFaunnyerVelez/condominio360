import { useState, useEffect } from 'react';
import { APP_CONFIG } from '../config/branding';
import { useAuth } from '../contexts/AuthContext';
import { getAllLeadsAndQuotes, formatDate, getClientName, type LeadOrQuote } from '../services/dataService';
import { TrendingUp, Users, FileText, Clock, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<LeadOrQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.organizationId) {
        console.log('⏳ Esperando organizationId...');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log('🔄 Cargando datos para organización:', user.organizationId);
        
        const result = await getAllLeadsAndQuotes(user.organizationId);
        setData(result);
        
        console.log('✅ Datos cargados exitosamente:', result.length, 'registros');
      } catch (err) {
        console.error('❌ Error al cargar datos:', err);
        setError('Error al cargar los datos. Por favor, intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.organizationId]);
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">Bienvenido</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {user?.displayName || user?.email?.split('@')[0]}
          </p>
        </div>
      </div>

      {/* Tarjetas de Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Registros"
          value={data.length.toString()}
          icon={TrendingUp}
          color="blue"
          trend="+12%"
        />
        <StatCard
          title="Leads"
          value={data.filter(item => item.type === 'lead').length.toString()}
          icon={Users}
          color="green"
          trend="+8%"
        />
        <StatCard
          title="Cotizaciones"
          value={data.filter(item => item.type === 'quote').length.toString()}
          icon={FileText}
          color="purple"
          trend="+15%"
        />
        <StatCard
          title="Pendientes"
          value={data.filter(item => item.estado === 'pendiente').length.toString()}
          icon={Clock}
          color="orange"
          trend="-5%"
        />
      </div>

      {/* Tabla de Leads y Cotizaciones */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Actividad Reciente
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Vista unificada de todas las solicitudes y cotizaciones
          </p>
        </div>

        {/* Estado de Carga */}
        {loading && (
          <div className="p-16 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Cargando datos...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-danger">
            <p className="text-danger font-medium">{error}</p>
          </div>
        )}

        {/* Tabla de Datos */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            {data.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">
                  No hay datos disponibles para mostrar
                </p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                  {data.map((item) => (
                    <tr 
                      key={item.id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.type === 'lead' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                            👥 Lead
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                            💰 Cotización
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                        <div className="font-medium">{getClientName(item)}</div>
                        <div className="text-gray-500 dark:text-gray-400 text-xs">
                          {item.type === 'lead' ? item.email : item.clienteEmail}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.estado === 'pendiente' 
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                            : item.estado === 'completado' || item.estado === 'cerrado'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
                        }`}>
                          {item.estado.charAt(0).toUpperCase() + item.estado.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de Tarjeta de Estadística
interface StatCardProps {
  title: string;
  value: string;
  icon: any;
  color: 'blue' | 'green' | 'purple' | 'orange';
  trend?: string;
}

function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const bgColorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/10',
    green: 'bg-green-50 dark:bg-green-900/10',
    purple: 'bg-purple-50 dark:bg-purple-900/10',
    orange: 'bg-orange-50 dark:bg-orange-900/10',
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {value}
          </p>
          {trend && (
            <p className={`text-sm mt-2 font-medium ${
              trend.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {trend} vs mes anterior
            </p>
          )}
        </div>
        <div className={`${bgColorClasses[color]} p-3 rounded-xl`}>
          <Icon className={`w-6 h-6 ${colorClasses[color]} text-white`} />
        </div>
      </div>
    </div>
  );
}
