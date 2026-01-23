import { useState } from 'react';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Clock, User, FileText, Settings, Trash2, Plus, Edit, LogIn } from 'lucide-react';
import type { SystemLog } from '../../types/log';

interface RecentActivityProps {
  logs: SystemLog[];
  loading?: boolean;
}

export function RecentActivity({ logs, loading = false }: RecentActivityProps) {
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const toggleLogExpansion = (logId: string) => {
    const newExpanded = new Set(expandedLogs);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedLogs(newExpanded);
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
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                {log.userEmail || 'Sistema'}
                              </span>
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
