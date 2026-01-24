import { useState } from 'react';
import { Pencil, Trash2, Eye, DollarSign, RotateCcw, Search, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { ProductQuotation } from '../../../types/productQuotation';
import { useAuth } from '../../../contexts/AuthContext';
import { notifications } from '../../../services/notifications.service';

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (timestamp: any) => {
  if (!timestamp) return '-';
  
  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    // Formato: "20 de ene de 2026, 11:15 a. m."
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    return date.toLocaleDateString('es-CO', options);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '-';
  }
};

interface ProductQuotationsTableProps {
  quotations: ProductQuotation[];
  loading: boolean;
  onEdit: (quotation: ProductQuotation) => void;
  onView: (quotation: ProductQuotation) => void;
  onDeleteRequest?: (quotationId: string, clientName: string) => void;
  onRefresh?: () => void;
  onMarkAsSold?: (quotationId: string) => void;
  onRevertSold?: (quotationId: string) => void;
}

export default function ProductQuotationsTable({
  quotations,
  loading: loadingProp,
  onEdit,
  onView,
  onDeleteRequest,
  onMarkAsSold,
  onRevertSold
}: ProductQuotationsTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrador';
  const [filter, setFilter] = useState<'all' | 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [filterFechaDesde, setFilterFechaDesde] = useState('');
  const [filterFechaHasta, setFilterFechaHasta] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Get unique users from quotations
  const getUniqueUsers = () => {
    const userMap = new Map<string, { name: string }>();
    
    quotations.forEach(quotation => {
      if (quotation.createdBy && !userMap.has(quotation.createdBy)) {
        userMap.set(quotation.createdBy, {
          name: quotation.createdByName || 'Usuario desconocido'
        });
      }
    });
    
    return Array.from(userMap.entries()).map(([id, user]) => ({
      id,
      name: user.name
    }));
  };

  const filteredQuotations = quotations.filter(q => {
    // Filter by status
    if (filter !== 'all' && q.status !== filter) return false;
    
    // Filter by selected users
    if (selectedUsers.length > 0 && q.createdBy && !selectedUsers.includes(q.createdBy)) return false;
    
    // Filter by date from
    if (filterFechaDesde) {
      const cotFecha = q.createdAt && typeof q.createdAt === 'object' && 'toDate' in q.createdAt 
        ? q.createdAt.toDate() 
        : new Date(q.createdAt);
      const fechaDesde = new Date(filterFechaDesde);
      if (cotFecha < fechaDesde) return false;
    }
    
    // Filter by date to
    if (filterFechaHasta) {
      const cotFecha = q.createdAt && typeof q.createdAt === 'object' && 'toDate' in q.createdAt 
        ? q.createdAt.toDate() 
        : new Date(q.createdAt);
      const fechaHasta = new Date(filterFechaHasta);
      fechaHasta.setHours(23, 59, 59, 999);
      if (cotFecha > fechaHasta) return false;
    }
    
    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      const matchesId = q.id?.toLowerCase().includes(searchLower);
      const matchesClientDocument = q.clientDocument?.toLowerCase().includes(searchLower);
      const matchesClientName = q.clientName?.toLowerCase().includes(searchLower);
      
      return matchesId || matchesClientDocument || matchesClientName;
    }
    
    return true;
  });

  // Pagination calculations
  const totalItems = filteredQuotations.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedQuotations = filteredQuotations.slice(startIndex, endIndex);

  const handleDelete = (quotationId: string, clientName: string) => {
    // Just call the parent to handle SweetAlert
    if (onDeleteRequest) {
      onDeleteRequest(quotationId, clientName);
    }
  };

  const getStatusBadge = (status: ProductQuotation['status']) => {
    const styles = {
      sin_terminar: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      finalizada: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      aprobada: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      vendido: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
    };

    const labels = {
      sin_terminar: 'Borrador',
      finalizada: 'Finalizada',
      aprobada: 'Aprobada',
      vendido: 'Vendido'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const countByStatus = (status: 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido') => {
    return quotations.filter(q => q.status === status).length;
  };

  const handleMarkAsSold = async (quotationId: string, clientName: string) => {
    const confirmed = await notifications.showConfirm(
      '¿Marcar como Vendido?',
      `¿Estás seguro de marcar la cotización de "${clientName}" como vendida? Esta acción indica que la cotización ha sido vendida exitosamente.`,
      {
        confirmButtonText: 'Sí, marcar como vendido',
        confirmButtonColor: '#10b981',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }

    setLoading(prev => ({ ...prev, [quotationId]: true }));

    try {
      await onMarkAsSold?.(quotationId);
      await notifications.showSuccess('¡Vendido!', `La cotización de "${clientName}" ha sido marcada como vendida`);
    } catch (error: any) {
      console.error('Error al marcar cotización como vendida:', error);
      await notifications.showError('Error', error.message || 'Error al marcar cotización como vendida');
    } finally {
      setLoading(prev => ({ ...prev, [quotationId]: false }));
    }
  };

  if (loadingProp) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 font-medium transition-colors ${
            filter === 'all'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Todas ({quotations.length})
        </button>
        <button
          onClick={() => setFilter('sin_terminar')}
          className={`px-4 py-2 font-medium transition-colors ${
            filter === 'sin_terminar'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Borradores ({countByStatus('sin_terminar')})
        </button>
        <button
          onClick={() => setFilter('finalizada')}
          className={`px-4 py-2 font-medium transition-colors ${
            filter === 'finalizada'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Finalizadas ({countByStatus('finalizada')})
        </button>
        <button
          onClick={() => setFilter('vendido')}
          className={`px-4 py-2 font-medium transition-colors ${
            filter === 'vendido'
              ? 'text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Vendidas ({countByStatus('vendido')})
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        {/* Search and Filter Row */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por cédula, ID de cotización o nombre del cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          {/* User Filter */}
          <div className="relative">
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm min-w-[200px] text-left flex items-center justify-between"
              >
                <span>
                  {selectedUsers.length === 0 
                    ? 'Seleccionar usuarios' 
                    : `${selectedUsers.length} usuario${selectedUsers.length === 1 ? '' : 's'} seleccionado${selectedUsers.length === 1 ? '' : 's'}`
                  }
                </span>
                <Filter className="w-4 h-4 ml-2" />
              </button>
              
              {/* Dropdown */}
              {showUserDropdown && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  <div className="p-3">
                    <div className="mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedUsers.length === 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([]);
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Todos los usuarios
                        </span>
                      </label>
                    </div>
                    
                    {getUniqueUsers().map((user) => (
                      <label key={user.id} className="flex items-center gap-2 cursor-pointer py-1 hover:bg-gray-50 dark:hover:bg-gray-700 px-1 rounded">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([...selectedUsers, user.id]);
                            } else {
                              setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {user.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              showFilters || (filterFechaDesde || filterFechaHasta)
                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
            {(filterFechaDesde || filterFechaHasta) && (
              <span className="ml-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {[filterFechaDesde, filterFechaHasta].filter(Boolean).length}
              </span>
            )}
          </button>
          
          {/* Clear Filters */}
          {(searchTerm || selectedUsers.length > 0 || filterFechaDesde || filterFechaHasta) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedUsers([]);
                setFilterFechaDesde('');
                setFilterFechaHasta('');
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Limpiar todo
            </button>
          )}
        </div>
        
        {/* Advanced Filters */}
        {showFilters && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha Desde
                </label>
                <input
                  type="date"
                  value={filterFechaDesde}
                  onChange={(e) => setFilterFechaDesde(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  value={filterFechaHasta}
                  onChange={(e) => setFilterFechaHasta(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table with integrated Pagination */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cédula
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Productos
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Subtotal
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  IVA
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Creado Por
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Editado Por
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedQuotations.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    {searchTerm || selectedUsers.length > 0 || filterFechaDesde || filterFechaHasta ? 'No se encontraron cotizaciones' : 'No hay cotizaciones de productos'}
                  </td>
                </tr>
              ) : (
                paginatedQuotations.map((quotation) => (
                  <tr key={quotation.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {quotation.clientName}
                      </div>
                      {quotation.clientEmail && (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {quotation.clientEmail}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {quotation.clientDocument || '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-white">
                      #{quotation.id?.substring(0, 8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {quotation.items.length} producto{quotation.items.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatCurrency(quotation.subtotalProducts)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatCurrency(quotation.totalIVA)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">
                      {formatCurrency(quotation.total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getStatusBadge(quotation.status)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {quotation.createdByPhotoURL ? (
                          <img
                            src={quotation.createdByPhotoURL}
                            alt={quotation.createdByName || 'Usuario'}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                            {quotation.createdByName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        )}
                        <span className="text-sm text-gray-900 dark:text-white">
                          {quotation.createdByName || 'Usuario'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {quotation.updatedBy ? (
                          <>
                            {quotation.createdByPhotoURL ? (
                              <img
                                src={quotation.createdByPhotoURL}
                                alt={quotation.updatedByName || 'Usuario'}
                                className="w-7 h-7 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-orange-600 flex items-center justify-center text-white text-sm font-semibold">
                                {quotation.updatedByName?.charAt(0).toUpperCase() || 'E'}
                              </div>
                            )}
                            <span className="text-sm text-gray-900 dark:text-white">
                              {quotation.updatedByName || 'Usuario'}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm text-gray-400 dark:text-gray-500">
                            No editado
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(quotation.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onView(quotation)}
                          className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {quotation.status === 'sin_terminar' && (
                          <button
                            onClick={() => onEdit(quotation)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        {quotation.status === 'finalizada' && isAdmin && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleMarkAsSold(quotation.id!, quotation.clientName);
                            }}
                            disabled={loading[quotation.id!]}
                            className="text-emerald-600 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Marcar como vendido"
                          >
                            <DollarSign className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-pulse' : ''}`} />
                          </button>
                        )}
                        {quotation.status === 'finalizada' && isAdmin && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onRevertSold?.(quotation.id!);
                            }}
                            className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300"
                            title="Devolver a borrador"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        {quotation.status === 'vendido' && isAdmin && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onRevertSold?.(quotation.id!);
                            }}
                            className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300"
                            title="Devolver a borrador"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDelete(quotation.id!, quotation.clientName);
                            }}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Integrated Pagination */}
        {totalItems > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-3 bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Items per page */}
              <div className="flex items-center gap-2">
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-700 dark:text-gray-300">registros por página</span>
              </div>
              
              {/* Page info */}
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Mostrando <span className="font-semibold">{startIndex + 1}</span> a{' '}
                <span className="font-semibold">{Math.min(endIndex, totalItems)}</span> de{' '}
                <span className="font-semibold">{totalItems}</span> registros totales
              </div>
              
              {/* Page navigation */}
              <div className="flex items-center gap-2">
                {/* First page */}
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Primera página"
                >
                  <ChevronsLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                
                {/* Previous page */}
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                
                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                {/* Next page */}
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                
                {/* Last page */}
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Última página"
                >
                  <ChevronsRight className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
