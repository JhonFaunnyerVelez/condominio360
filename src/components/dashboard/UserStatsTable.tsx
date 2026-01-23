import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ChevronDown, ChevronUp, Target } from 'lucide-react';

interface UserStatsTableProps {
  userStats: any[];
}

export function UserStatsTable({ userStats }: UserStatsTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const { userProfile } = useAuth();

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

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              #
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Usuario
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Cargo
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-32">
              Última Conexión
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              Hoy
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-24">
              Productos
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-24">
              Proyectos
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-20">
              Total
            </th>
            <th className="px-2 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
          {userStats.map((user, index) => {
            const rank = index + 1;
            const rankStyle = getRankBadge(rank);
            const isExpanded = expandedRows.has(index);
            const isTop3 = rank <= 3;

            return (
              <>
                <tr
                  key={index}
                  className={`transition-all duration-200 ${
                    isTop3 
                      ? rankStyle.bg + ' ' + rankStyle.text + ' shadow-sm'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {/* Rank */}
                  <td className="px-3 py-3">
                    <div className={`text-2xl font-bold text-center ${
                      !isTop3 ? 'text-gray-400 dark:text-gray-500' : ''
                    }`}>
                      {rankStyle.icon}
                    </div>
                  </td>

                  {/* Usuario con foto */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden ring-1 ring-white dark:ring-gray-700 shadow-sm">
                        {user.photoURL ? (
                          <img 
                            src={user.photoURL} 
                            alt={user.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-sm">${user.name.charAt(0).toUpperCase()}</div>`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-sm">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{user.position || 'Sin cargo'}</div>
                        {isUserLoggedInToday() && (
                          <div className="text-xs font-medium flex items-center gap-1 text-green-600 dark:text-green-400">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span>Activo hoy</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Cargo */}
                  <td className="px-3 py-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {user.position || '-'}
                    </div>
                  </td>

                  {/* Última Conexión */}
                  <td className="px-3 py-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {user.lastLoginAt ? formatLastLogin(user.lastLoginAt) : 'Nunca'}
                    </div>
                  </td>

                  {/* Hoy */}
                  <td className="px-3 py-3 text-center">
                    <div className={`text-lg font-semibold ${
                      isTop3 ? 'text-yellow-700' : user.today > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-600'
                    }`}>
                      {user.today}
                    </div>
                  </td>

                  {/* Productos */}
                  <td className="px-3 py-3 text-center">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      isTop3 
                        ? 'bg-white/60 backdrop-blur-sm text-indigo-800'
                        : 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300'
                    }`}>
                      {user.products.total}
                    </div>
                  </td>

                  {/* Proyectos */}
                  <td className="px-3 py-3 text-center">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      isTop3 
                        ? 'bg-white/60 backdrop-blur-sm text-teal-800'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300'
                    }`}>
                      {user.manual.total}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="px-3 py-3 text-center">
                    <div className={`text-xl font-bold ${
                      isTop3 ? 'text-yellow-800' : 'text-gray-900 dark:text-white'
                    }`}>
                      {user.total}
                    </div>
                  </td>

                  {/* Botón expandir */}
                  <td className="px-2 py-3 text-center">
                    <button
                      onClick={() => toggleRow(index)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                </tr>
                {isExpanded && (
                  <tr>
                    <td colSpan={8} className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50">
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Estadísticas Detalladas</h4>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Cotizaciones de Productos:</span>
                                <span className="font-medium text-gray-900 dark:text-white">{user.products.total}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Sin terminar:</span>
                                <span className="font-medium text-orange-600 dark:text-orange-400">{user.products.sin_terminar}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Finalizadas:</span>
                                <span className="font-medium text-green-600 dark:text-green-400">{user.products.finalizada}</span>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cotizaciones de Proyectos</h4>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Cotizaciones de Proyectos:</span>
                                <span className="font-medium text-gray-900 dark:text-white">{user.manual.total}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Sin terminar:</span>
                                <span className="font-medium text-orange-600 dark:text-orange-400">{user.manual.sin_terminar}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Finalizadas:</span>
                                <span className="font-medium text-green-600 dark:text-green-400">{user.manual.finalizada}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600 dark:text-gray-400">Aprobadas:</span>
                                <span className="font-medium text-blue-600 dark:text-blue-400">{user.manual.aprobada}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Actividad Reciente</h4>
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-green-500" />
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                              Activo hoy • {user.today} cotización{user.today !== 1 ? 'es' : ''}
                            </span>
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
  );
}
