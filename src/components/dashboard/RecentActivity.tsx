import { useState } from 'react';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Clock, UserIcon as User, FileText, Settings, Trash2, Plus, Edit, LogIn, AlertTriangle, Filter } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { deleteLogs, getRecentLogs } from '../../services/logService';
import Swal from 'sweetalert2';
import type { SystemLog } from '../../types/log';
import type { User as UserType } from '../../types/user';

interface RecentActivityProps {
  logs: SystemLog[];
  loading?: boolean;
  onDelete?: () => void;
  logDateFilter?: '24h' | '7d' | '30d' | 'all';
  logUserFilter?: string;
  logStartDate?: string | null;
  logEndDate?: string | null;
  allUsers?: UserType[];
  logActionFilter?: string;
  onActionFilterChange?: (action: string) => void;
}

export function RecentActivity({ 
  logs, 
  loading = false, 
  onDelete, 
  logDateFilter, 
  logUserFilter, 
  logStartDate, 
  logEndDate,
  allUsers = [],
  logActionFilter,
  onActionFilterChange
}: RecentActivityProps) {
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [isDeleting, setIsDeleting] = useState(false);
  const itemsPerPage = 8;
  const { user, userProfile } = useAuth();

  const toggleLogExpansion = (logId: string) => {
    const newExpanded = new Set(expandedLogs);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedLogs(newExpanded);
  };

  // Verificar si el usuario es administrador
  const isAdmin = userProfile?.role === 'administrador' || userProfile?.role === 'admin' || userProfile?.role === 'superadmin';
  
  // Debug: Mostrar información del usuario en consola
  console.log('Debug - User info:', {
    user: user?.email,
    userProfile: userProfile,
    isAdmin,
    role: userProfile?.role
  });

  // Función para eliminar logs filtrados
  const handleDeleteLogs = async () => {
    if (!isAdmin || !user?.organizationId) {
      alert('No tienes permisos para eliminar logs');
      return;
    }

    // Obtener conteo de logs que se eliminarán
    let deleteOptions: any = {};
    
    if (logUserFilter && logUserFilter !== 'all') {
      deleteOptions.userId = logUserFilter;
      console.log('Debug - Eliminando por userId (authUid):', logUserFilter);
    }
    
    if (logActionFilter && logActionFilter !== 'all') {
      deleteOptions.action = logActionFilter;
      console.log('Debug - Eliminando por acción:', logActionFilter);
    }
    
    if (logStartDate) {
      deleteOptions.startDate = new Date(logStartDate);
    }
    
    if (logEndDate) {
      deleteOptions.endDate = new Date(logEndDate);
    } else if (logDateFilter !== 'all') {
      // Si no hay rango personalizado, usar el filtro de fecha
      const now = new Date();
      const hoursMap = {
        '24h': 24,
        '7d': 24 * 7,
        '30d': 24 * 30,
      };
      const hours = hoursMap[logDateFilter as keyof typeof hoursMap];
      if (hours) {
        deleteOptions.startDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
      }
    }

    // Obtener conteo de logs que se eliminarán
    try {
      const logsToDelete = await getRecentLogs(user.organizationId, deleteOptions);
      const countToDelete = logsToDelete.length;
      
      if (countToDelete === 0) {
        await Swal.fire({
          icon: 'info',
          title: 'Sin logs para eliminar',
          text: 'No hay logs que coincidan con los filtros actuales para eliminar.',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      // Construir mensaje de filtros
      let filterDescription = 'Filtros aplicados:\n\n';
      
      // Filtro de acción
      if (logActionFilter && logActionFilter !== 'all') {
        const actionMap = {
          'CREATE': '➕ Creación',
          'UPDATE': '✏️ Edición',
          'DELETE': '🗑️ Eliminación',
          'LOGIN': '🔑 Inicio de sesión'
        };
        filterDescription += `• Acción: ${actionMap[logActionFilter as keyof typeof actionMap]}\n`;
      } else {
        filterDescription += '• Acción: Todas las acciones\n';
      }
      
      // Filtro de usuario
      if (logUserFilter && logUserFilter !== 'all') {
        const selectedUser = allUsers.find((u: UserType) => u.id === logUserFilter || u.authUid === logUserFilter);
        filterDescription += `• Usuario: ${selectedUser?.displayName || selectedUser?.email || logUserFilter}\n`;
      } else {
        filterDescription += '• Usuario: Todos los usuarios\n';
      }
      
      // Filtro de período
      if (logDateFilter !== 'all') {
        const dateFilterMap = {
          '24h': 'Últimas 24 horas',
          '7d': 'Últimos 7 días',
          '30d': 'Últimos 30 días'
        };
        filterDescription += `• Período: ${dateFilterMap[logDateFilter as keyof typeof dateFilterMap]}\n`;
      } else if (logStartDate || logEndDate) {
        if (logStartDate && logEndDate) {
          filterDescription += `• Rango: ${logStartDate} a ${logEndDate}\n`;
        } else if (logStartDate) {
          filterDescription += `• Desde: ${logStartDate}\n`;
        } else if (logEndDate) {
          filterDescription += `• Hasta: ${logEndDate}\n`;
        }
      } else {
        filterDescription += '• Período: Todo el tiempo\n';
      }

      const confirmMessage = `Se eliminarán ${countToDelete} logs permanentemente.\n\n${filterDescription}\nEsta acción no se puede deshacer.`;

      const result = await Swal.fire({
        icon: 'warning',
        title: '⚠️ ELIMINACIÓN DE LOGS',
        html: `<div style="text-align: left; white-space: pre-wrap;">${confirmMessage}</div>`,
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        reverseButtons: true,
      });

      if (!result.isConfirmed) return;

      setIsDeleting(true);

      const deletedCount = await deleteLogs(user.organizationId, deleteOptions);
      
      await Swal.fire({
        icon: 'success',
        title: '✅ Logs eliminados',
        text: `Se han eliminado ${deletedCount} logs exitosamente`,
        confirmButtonColor: '#10b981',
        timer: 3000,
        timerProgressBar: true,
      });
      
      // Notificar al componente padre para que recargue los datos
      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error('Error al obtener conteo de logs:', error);
      
      // Si hay error al obtener conteo, mostrar SweetAlert de error
      await Swal.fire({
        icon: 'error',
        title: 'Error al obtener logs',
        text: 'No se pudo obtener el conteo de logs. Por favor, intenta de nuevo.',
        confirmButtonColor: '#ef4444',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatLogAction = (action: string): { text: string; color: string; bgColor: string; icon: React.ReactNode } => {
    switch (action) {
      case 'CREATE':
        return {
          text: 'Creó',
          color: 'text-green-700 dark:text-green-400',
          bgColor: 'bg-green-100 dark:bg-green-900/30',
          icon: <Plus className="w-4 h-4" />
        };
      case 'UPDATE':
        return {
          text: 'Actualizó',
          color: 'text-blue-700 dark:text-blue-400',
          bgColor: 'bg-blue-100 dark:bg-blue-900/30',
          icon: <Edit className="w-4 h-4" />
        };
      case 'DELETE':
        return {
          text: 'Eliminó',
          color: 'text-red-700 dark:text-red-400',
          bgColor: 'bg-red-100 dark:bg-red-900/30',
          icon: <Trash2 className="w-4 h-4" />
        };
      case 'LOGIN':
        return {
          text: 'Inició sesión',
          color: 'text-purple-700 dark:text-purple-400',
          bgColor: 'bg-purple-100 dark:bg-purple-900/30',
          icon: <LogIn className="w-4 h-4" />
        };
      default:
        return {
          text: action,
          color: 'text-gray-700 dark:text-gray-400',
          bgColor: 'bg-gray-100 dark:bg-gray-900/20',
          icon: <Settings className="w-4 h-4" />
        };
    }
  };

  const getTimeAgo = (date: Date): string => {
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
      day: 'numeric', 
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  // Paginación
  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = logs.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-primary mb-3"></div>
        <p className="text-sm text-gray-600 dark:text-gray-400">Cargando actividad...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-wrap gap-4">
          {/* Filtro de acciones */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Acciones
            </label>
            <div className="relative">
              <select
                value={logActionFilter || 'all'}
                onChange={(e) => onActionFilterChange?.(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
              >
                <option value="all">🔍 Todas las acciones</option>
                <option value="CREATE">➕ Creación</option>
                <option value="UPDATE">✏️ Edición</option>
                <option value="DELETE">🗑️ Eliminación</option>
                <option value="LOGIN">🔑 Inicio de sesión</option>
              </select>
              <Filter className="absolute right-2 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          
          {/* Botón de eliminar para administradores */}
          {isAdmin && (
            <div className="flex items-end">
              <button
                onClick={handleDeleteLogs}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Eliminando...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Eliminar Logs Filtrados</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Debug info - temporal para verificar rol */}
      {isAdmin && (
        <div className="bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                🔑 Modo Administrador
              </span>
              <span className="text-xs text-green-600 dark:text-green-400">
                Filtros activos: {(logActionFilter !== 'all' ? 'Acción: ' + logActionFilter : 'Todas') + (logUserFilter !== 'all' ? ' | Usuario: ' + logUserFilter : '')}
              </span>
            </div>
          </div>
        </div>
      )}
      
      {logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <Clock className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">Sin actividad reciente</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            No hay actividad registrada con los filtros seleccionados.
          </p>
        </div>
      ) : (
        <>
          {/* Tabla de actividad */}
          <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-12">
                      Tipo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Descripción
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-40">
                      Usuario
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-32">
                      Tiempo
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider w-16">
                       
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                  {currentLogs.map((log) => {
                    const logDate = log.timestamp?.toDate ? log.timestamp.toDate() : new Date();
                    const timeAgo = getTimeAgo(logDate);
                    const actionInfo = formatLogAction(log.action);
                    const isExpanded = expandedLogs.has(log.id);
                    const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0;
                    
                    return (
                      <>
                        <tr
                          key={log.id}
                          className={`transition-colors ${
                            isExpanded 
                              ? 'bg-blue-50 dark:bg-blue-900/10' 
                              : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                          }`}
                        >
                          {/* Icono de acción */}
                          <td className="px-4 py-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              actionInfo.bgColor
                            }`}>
                              <span className={actionInfo.color}>
                                {actionInfo.icon}
                              </span>
                            </div>
                          </td>
                          
                          {/* Descripción */}
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {log.description}
                            </p>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                              actionInfo.bgColor
                            }`}>
                              <span className={actionInfo.color}>
                                {actionInfo.text}
                              </span>
                            </span>
                          </td>
                          
                          {/* Usuario */}
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {log.userEmail ? log.userEmail.split('@')[0] : 'Sistema'}
                                </span>
                              </div>
                              {log.userEmail && (
                                <span className="text-xs text-gray-500 dark:text-gray-400 ml-6">
                                  {log.userEmail}
                                </span>
                              )}
                            </div>
                          </td>
                          
                          {/* Tiempo */}
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {timeAgo}
                            </span>
                          </td>
                          
                          {/* Botón expandir */}
                          <td className="px-4 py-3 text-center">
                            {hasMetadata && (
                              <button
                                onClick={() => toggleLogExpansion(log.id)}
                                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                title="Ver detalles"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                        
                        {/* Fila expandida con metadata */}
                        {isExpanded && hasMetadata && (
                          <tr className="bg-gray-50 dark:bg-gray-800/50">
                            <td colSpan={5} className="px-4 py-3">
                              <div className="flex items-start gap-2 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <FileText className="w-4 h-4 text-gray-500 dark:text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Detalles adicionales</h4>
                                  <div className="grid grid-cols-2 gap-2">
                                    {log.metadata && Object.entries(log.metadata).map(([key, value]) => (
                                      <div key={key} className="flex items-start gap-2">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 capitalize">
                                          {key.replace(/([A-Z])/g, ' $1').trim()}:
                                        </span>
                                        <span className="text-xs text-gray-700 dark:text-gray-300 break-all">
                                          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                        </span>
                                      </div>
                                    ))}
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

          {/* Paginación mejorada */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Mostrando <span className="font-medium">{startIndex + 1}</span> a <span className="font-medium">{Math.min(endIndex, logs.length)}</span> de <span className="font-medium">{logs.length}</span> registros
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Anterior
                </button>
                
                <div className="hidden sm:flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let page;
                    if (totalPages <= 7) {
                      page = i + 1;
                    } else if (currentPage <= 4) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      page = totalPages - 6 + i;
                    } else {
                      page = currentPage - 3 + i;
                    }
                    
                    return (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                          currentPage === page
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                
                <span className="sm:hidden text-sm text-gray-700 dark:text-gray-300">
                  Página {currentPage} de {totalPages}
                </span>
                
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
