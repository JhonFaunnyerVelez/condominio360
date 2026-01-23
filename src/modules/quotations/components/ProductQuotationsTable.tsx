import { useState } from 'react';
import { Pencil, Trash2, Eye, DollarSign, RotateCcw } from 'lucide-react';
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
  const [filter, setFilter] = useState<'all' | 'sin_terminar' | 'finalizada' | 'vendido'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  const filteredQuotations = quotations.filter(quotation => {
    const matchesFilter = filter === 'all' || quotation.status === filter;
    const matchesSearch = quotation.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quotation.clientDocument?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quotation.id?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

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

      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="Buscar por cliente, cédula o ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        />
      </div>

      {/* Table */}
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
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    {searchTerm ? 'No se encontraron cotizaciones' : 'No hay cotizaciones de productos'}
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((quotation) => (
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
      </div>
    </div>
  );
}
