import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ChevronDown, ChevronUp, Target, Users, Award, HelpCircle } from 'lucide-react';
import { calculateUserTotalPoints } from '../../utils/pointsCalculator';
import { PointsInfoModal } from './PointsInfoModal';

interface UserPerformanceProps {
  userStats: any[];
  loading?: boolean;
}

export function UserPerformance({ userStats, loading = false }: UserPerformanceProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [showPointsInfo, setShowPointsInfo] = useState(false);
  const { userProfile } = useAuth();

  // Escuchar evento personalizado para abrir modal de puntos
  useEffect(() => {
    const handleOpenPointsInfo = () => setShowPointsInfo(true);
    window.addEventListener('openPointsInfo', handleOpenPointsInfo);
    
    return () => {
      window.removeEventListener('openPointsInfo', handleOpenPointsInfo);
    };
  }, []);

  // Función para formatear la última conexión
  const formatLastLogin = (lastLoginAt: any) => {
    if (!lastLoginAt) return 'Nunca';
    
    const date = lastLoginAt instanceof Date ? lastLoginAt : lastLoginAt.toDate();
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;
    
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'short', 
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
  };

  // Verificar si el usuario inició sesión hoy
  const isUserLoggedInToday = () => {
    if (!userProfile?.lastLoginAt) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastLoginDate = userProfile.lastLoginAt instanceof Date 
      ? userProfile.lastLoginAt 
      : userProfile.lastLoginAt.toDate();
    return lastLoginDate >= today;
  };

  const toggleRow = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: '🥇', bg: 'bg-gradient-to-r from-yellow-100 to-yellow-200', text: 'text-yellow-800' };
    if (rank === 2) return { icon: '🥈', bg: 'bg-gradient-to-r from-blue-100 to-blue-200', text: 'text-blue-800' };
    if (rank === 3) return { icon: '🥉', bg: 'bg-gradient-to-r from-red-100 to-red-200', text: 'text-red-800' };
    return { icon: `#${rank}`, bg: 'bg-gray-50 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400' };
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-primary"></div>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">Cargando rendimiento...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-600" />
            Rendimiento por Usuario - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Sistema de puntos basado en cotizaciones del mes
          </p>
        </div>
        <button
          onClick={() => setShowPointsInfo(true)}
          className="p-2 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-colors"
          title="¿Cómo funcionan los puntos?"
        >
          <HelpCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </button>
      </div>
      
      {userStats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 rounded-full flex items-center justify-center mb-3">
            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Sin datos de rendimiento</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
            No hay información de rendimiento disponible para mostrar.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800/50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-16">
                    #
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Usuario
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider w-28">
                    <div className="flex items-center justify-center gap-1">
                      <Award className="w-4 h-4" />
                      <span>Puntos</span>
                      <button
                        onClick={() => setShowPointsInfo(true)}
                        className="ml-1 p-0.5 hover:bg-purple-200 dark:hover:bg-purple-800 rounded transition-colors"
                        title="¿Cómo funcionan los puntos?"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      </button>
                    </div>
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-16">
                    Hoy
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-32">
                    Cotizaciones
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider w-28">
                    Vendidas
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-28">
                    Última Conexión
                  </th>
                  <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-12">
                    
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                {userStats.map((user, index) => {
                  const rank = index + 1;
                  const rankStyle = getRankBadge(rank);
                  const isExpanded = expandedRows.has(index);
                  const isTop3 = rank <= 3;

                  // Calcular puntos del usuario
                  const allQuotations = [...(user.quotations || [])];
                  const pointsData = calculateUserTotalPoints(allQuotations);

                  return (
                    <>
                      <tr
                        key={index}
                        className={`transition-all duration-200 ${
                          isTop3 
                            ? rankStyle.bg + ' ' + rankStyle.text + ' border-l-2 border-yellow-400'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        }`}
                      >
                        {/* Rank */}
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center">
                            <div className={`text-xl font-bold ${
                              !isTop3 ? 'text-gray-400 dark:text-gray-500' : ''
                            }`}>
                              {rankStyle.icon}
                            </div>
                          </div>
                        </td>

                        {/* Usuario con foto */}
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <div className="relative">
                              <div className="w-9 h-9 rounded-full overflow-hidden ring-1 ring-white dark:ring-gray-700 shadow-sm">
                                {user.photoURL ? (
                                  <img 
                                    src={user.photoURL} 
                                    alt={user.name} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                      e.currentTarget.parentElement!.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">${user.name.charAt(0).toUpperCase()}</div>`;
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                    {user.name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                              </div>
                              {isUserLoggedInToday() && (
                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.position || 'Sin cargo'}</div>
                            </div>
                          </div>
                        </td>

                        {/* Puntos - LA COLUMNA MÁS IMPORTANTE */}
                        <td className="px-3 py-2 text-center">
                          <div className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg font-bold text-base ${
                            isTop3 
                              ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg scale-110' 
                              : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md'
                          }`}>
                            <Award className="w-5 h-5" />
                            <span>{pointsData.totalPoints}</span>
                          </div>
                        </td>

                        {/* Hoy */}
                        <td className="px-3 py-2 text-center">
                          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-semibold text-sm ${
                            user.today > 0 ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300' : 
                            'bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-500'
                          }`}>
                            {user.today}
                          </div>
                        </td>

                        {/* Cotizaciones combinadas */}
                        <td className="px-3 py-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                              'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                            }`}>
                              {user.products.total}
                            </div>
                            <span className="text-gray-400 dark:text-gray-600">+</span>
                            <div className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                              'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
                            }`}>
                              {user.manual.total}
                            </div>
                            <span className="text-gray-400 dark:text-gray-600">=</span>
                            <div className={`inline-flex items-center justify-center w-7 h-7 rounded font-bold text-sm ${
                              isTop3 
                                ? 'bg-gradient-to-br from-gray-700 to-gray-800 text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                            }`}>
                              {user.total}
                            </div>
                          </div>
                        </td>

                        {/* Vendidas */}
                        <td className="px-3 py-2 text-center">
                          <div className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                            (user.products.vendido + user.manual.vendido) > 0
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                          }`}>
                            {(user.products.vendido || 0) + (user.manual.vendido || 0)}
                          </div>
                        </td>

                        {/* Última Conexión */}
                        <td className="px-3 py-2">
                          <div className="text-center">
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {user.lastLoginAt ? formatLastLogin(user.lastLoginAt) : 'Nunca'}
                            </div>
                          </div>
                        </td>

                        {/* Botón expandir */}
                        <td className="px-2 py-2 text-center">
                          <button
                            onClick={() => toggleRow(index)}
                            className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all duration-200 rounded-lg hover:scale-110 shadow-sm hover:shadow-md"
                            title={isExpanded ? "Ocultar detalles" : "Ver detalles de rendimiento"}
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={8} className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50">
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Estadísticas de Productos</h4>
                                  <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Total:</span>
                                      <span className="font-medium text-gray-900 dark:text-white">{user.products.total}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Borrador:</span>
                                      <span className="font-medium text-orange-600 dark:text-orange-400">{user.products.sin_terminar}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Finalizadas:</span>
                                      <span className="font-medium text-green-600 dark:text-green-400">{user.products.finalizada}</span>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Estadísticas de Proyectos</h4>
                                  <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Total:</span>
                                      <span className="font-medium text-gray-900 dark:text-white">{user.manual.total}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Borrador:</span>
                                      <span className="font-medium text-orange-600 dark:text-orange-400">{user.manual.sin_terminar}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Finalizadas:</span>
                                      <span className="font-medium text-green-600 dark:text-green-400">{user.manual.finalizada}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-600 dark:text-gray-400">Aprobadas:</span>
                                      <span className="font-medium text-blue-600 dark:text-blue-400">{user.manual.aprobada}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-2 mb-3">
                                  <Target className="w-4 h-4 text-green-500" />
                                  <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                                    Activo hoy • {user.today} cotización{user.today !== 1 ? 'es' : ''}
                                  </span>
                                </div>
                                
                                {/* Desglose de Puntos */}
                                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                                  <div className="flex items-center gap-2 mb-3">
                                    <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    <h4 className="text-sm font-bold text-purple-900 dark:text-purple-300">Desglose de Puntos: {pointsData.totalPoints} pts</h4>
                                  </div>
                                  
                                  <div className="grid grid-cols-2 gap-4">
                                    {/* Puntos por Estado */}
                                    <div>
                                      <h5 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Por Estado</h5>
                                      <div className="space-y-1.5">
                                        {pointsData.byStatus.borrador.count > 0 && (
                                          <div className="flex justify-between items-center text-xs bg-white dark:bg-gray-800 rounded px-2 py-1.5">
                                            <span className="text-gray-600 dark:text-gray-400">
                                              <span className="font-medium text-orange-600 dark:text-orange-400">{pointsData.byStatus.borrador.count}</span> Borrador
                                            </span>
                                            <span className="font-bold text-orange-600 dark:text-orange-400">{pointsData.byStatus.borrador.points} pts</span>
                                          </div>
                                        )}
                                        {pointsData.byStatus.finalizada.count > 0 && (
                                          <div className="flex justify-between items-center text-xs bg-white dark:bg-gray-800 rounded px-2 py-1.5">
                                            <span className="text-gray-600 dark:text-gray-400">
                                              <span className="font-medium text-green-600 dark:text-green-400">{pointsData.byStatus.finalizada.count}</span> Finalizada
                                            </span>
                                            <span className="font-bold text-green-600 dark:text-green-400">{pointsData.byStatus.finalizada.points} pts</span>
                                          </div>
                                        )}
                                        {pointsData.byStatus.aprobada.count > 0 && (
                                          <div className="flex justify-between items-center text-xs bg-white dark:bg-gray-800 rounded px-2 py-1.5">
                                            <span className="text-gray-600 dark:text-gray-400">
                                              <span className="font-medium text-blue-600 dark:text-blue-400">{pointsData.byStatus.aprobada.count}</span> Aprobada
                                            </span>
                                            <span className="font-bold text-blue-600 dark:text-blue-400">{pointsData.byStatus.aprobada.points} pts</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {/* Puntos por Ventas */}
                                    <div>
                                      <h5 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Por Ventas</h5>
                                      <div className="space-y-1.5">
                                        {pointsData.byStatus.vendido.count > 0 ? (
                                          <>
                                            <div className="flex justify-between items-center text-xs bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/30 dark:to-green-900/30 rounded px-2 py-1.5 border border-emerald-200 dark:border-emerald-800">
                                              <span className="text-gray-700 dark:text-gray-300">
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">{pointsData.byStatus.vendido.count}</span> Vendidas
                                              </span>
                                              <span className="font-bold text-emerald-600 dark:text-emerald-400">{pointsData.byStatus.vendido.points} pts</span>
                                            </div>
                                            {pointsData.salesBreakdown.map((sale) => (
                                              <div key={sale.range} className="flex justify-between items-center text-xs bg-white dark:bg-gray-800 rounded px-2 py-1.5 ml-3">
                                                <span className="text-gray-600 dark:text-gray-400">
                                                  <span className="font-medium text-emerald-600 dark:text-emerald-400">{sale.count}x</span> {sale.range}
                                                </span>
                                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{sale.points} pts</span>
                                              </div>
                                            ))}
                                          </>
                                        ) : (
                                          <div className="text-xs text-gray-400 dark:text-gray-500 italic py-2">Sin ventas aún</div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Modal de información de puntos */}
      <PointsInfoModal 
        isOpen={showPointsInfo} 
        onClose={() => setShowPointsInfo(false)} 
      />
    </div>
  );
}
