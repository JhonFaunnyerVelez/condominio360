import { useState } from 'react';
import { Eye, Edit, Trash2, Clock, CheckCircle, Mail, Phone, Calendar, Award, Zap, Download, RotateCcw, Search, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, DollarSign } from 'lucide-react';
import type { ManualQuotation } from '../../../types/manualQuotation';
import { generateQuotationPDF } from '../../../utils/pdfGenerator';
import { useAuth } from '../../../contexts/AuthContext';
import { notifications } from '../../../services/notifications.service';

interface ManualQuotationsTableProps {
  quotations: ManualQuotation[];
  onDelete: (quotationId: string) => void;
  onView: (quotation: ManualQuotation) => void;
  onEdit: (quotation: ManualQuotation) => void;
  onTerminate?: (quotationId: string) => void;
  onMarkAsSold?: (quotationId: string) => void;
  onRevertSold?: (quotationId: string) => void;
}

export default function ManualQuotationsTable({
  quotations,
  onDelete,
  onView,
  onEdit,
  onTerminate,
  onMarkAsSold,
  onRevertSold,
}: ManualQuotationsTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrador';
  const shouldShowDeleteButton = user?.role === 'administrador';
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pdfLoading, setPdfLoading] = useState<{ [key: string]: boolean }>({});
  const [filter, setFilter] = useState<'all' | 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [filterTipoSistema, setFilterTipoSistema] = useState<string>('todos');
  const [filterFechaDesde, setFilterFechaDesde] = useState('');
  const [filterFechaHasta, setFilterFechaHasta] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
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
    setMessage(null);

    try {
      await onMarkAsSold?.(quotationId);
      setMessage({ type: 'success', text: `Cotización de "${clientName}" marcada como vendida exitosamente` });
      
      await notifications.showSuccess('¡Vendido!', `La cotización de "${clientName}" ha sido marcada como vendida`);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error al marcar cotización como vendida' });
      
      await notifications.showError('Error', error.message || 'Error al marcar cotización como vendida');
    } finally {
      setLoading(prev => ({ ...prev, [quotationId]: false }));
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleRevertSold = async (quotationId: string, clientName: string) => {
    const confirmed = await notifications.showConfirm(
      '¿Devolver a Borrador?',
      `¿Estás seguro de devolver la cotización de "${clientName}" al estado "Borrador"? Esta acción revertirá el estado de vendido.`,
      {
        confirmButtonText: 'Sí, devolver',
        confirmButtonColor: '#f59e0b',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }

    setLoading(prev => ({ ...prev, [quotationId]: true }));
    setMessage(null);

    try {
      await onRevertSold?.(quotationId);
      setMessage({ type: 'success', text: `Cotización de "${clientName}" devuelta a borrador exitosamente` });
      
      await notifications.showSuccess('¡Revertido!', `La cotización de "${clientName}" ha sido devuelta a borrador`);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error al devolver cotización' });
      
      await notifications.showError('Error', error.message || 'Error al devolver cotización');
    } finally {
      setLoading(prev => ({ ...prev, [quotationId]: false }));
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleTerminate = async (quotationId: string, clientName: string) => {
    const confirmed = await notifications.showConfirm(
      '¿Devolver a "Borrador"?',
      `¿Estás seguro de devolver la cotización de "${clientName}" a estado "borrador"?<br><br><small>Esta acción eliminará la aprobación y permitirá editar la cotización nuevamente.</small>`,
      {
        confirmButtonText: 'Sí, devolver',
        confirmButtonColor: '#f97316',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }

    setLoading(prev => ({ ...prev, [quotationId]: true }));
    setMessage(null);

    try {
      await onTerminate?.(quotationId);
      setMessage({ type: 'success', text: `Cotización de "${clientName}" devuelta a "borrador" exitosamente` });
      
      await notifications.showSuccess('¡Acción completada!', `La cotización de "${clientName}" ha sido devuelta a "borrador"`);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error al devolver cotización a "borrador"' });
      
      await notifications.showError('Error', error.message || 'Error al devolver cotización a "borrador"');
    } finally {
      setLoading(prev => ({ ...prev, [quotationId]: false }));
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDelete = async (quotationId: string, clientName: string) => {
    const confirmed = await notifications.showDeleteConfirmation(
      'Cotización Manual',
      clientName
    );

    if (!confirmed) {
      return;
    }

    setLoading(prev => ({ ...prev, [quotationId]: true }));
    setMessage(null);

    try {
      await onDelete(quotationId);
      setMessage({ type: 'success', text: `Cotización de "${clientName}" eliminada exitosamente` });
      
      // Show success notification
      await notifications.showSuccess('¡Eliminada!', `La cotización de "${clientName}" ha sido eliminada`);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error al eliminar cotización' });
      
      // Show error notification
      await notifications.showError('Error', error.message || 'Error al eliminar cotización');
    } finally {
      setLoading(prev => ({ ...prev, [quotationId]: false }));
      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDownloadPDF = async (quotation: ManualQuotation) => {
    setPdfLoading(prev => ({ ...prev, [quotation.id!]: true }));
    try {
      await generateQuotationPDF(quotation);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar el PDF');
    } finally {
      setPdfLoading(prev => ({ ...prev, [quotation.id!]: false }));
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '-';
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'sin_terminar') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
          <Clock className="w-3 h-3" />
          Borrador
        </span>
      );
    }
    if (status === 'finalizada') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
          <CheckCircle className="w-3 h-3" />
          Finalizada
        </span>
      );
    }
    if (status === 'vendido') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
          <DollarSign className="w-3 h-3" />
          Vendido
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
        <Award className="w-3 h-3" />
        Aprobada
      </span>
    );
  };

  const filteredQuotations = quotations.filter(q => {
    // Filter by status
    if (filter !== 'all' && q.status !== filter) return false;
    
    // Filter by selected users
    if (selectedUsers.length > 0 && q.createdBy && !selectedUsers.includes(q.createdBy)) return false;
    
    // Filter by system type
    if (filterTipoSistema !== 'todos' && q.systemType !== filterTipoSistema) return false;
    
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

  const countByStatus = (status: 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido') => {
    return quotations.filter(q => q.status === status).length;
  };

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'all'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Todas ({quotations.length})
          {filter === 'all' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFilter('sin_terminar')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'sin_terminar'
              ? 'text-yellow-600 dark:text-yellow-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Borrador ({countByStatus('sin_terminar')})
          {filter === 'sin_terminar' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-600 dark:bg-yellow-400"></div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFilter('finalizada')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'finalizada'
              ? 'text-green-600 dark:text-green-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Finalizadas ({countByStatus('finalizada')})
          {filter === 'finalizada' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600 dark:bg-green-400"></div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFilter('aprobada')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'aprobada'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Aprobadas ({countByStatus('aprobada')})
          {filter === 'aprobada' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFilter('vendido')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'vendido'
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Vendidas ({countByStatus('vendido')})
          {filter === 'vendido' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"></div>
          )}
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
              showFilters || (filterTipoSistema !== 'todos' || filterFechaDesde || filterFechaHasta)
                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
            {(filterTipoSistema !== 'todos' || filterFechaDesde || filterFechaHasta) && (
              <span className="ml-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {[filterTipoSistema !== 'todos', filterFechaDesde, filterFechaHasta].filter(Boolean).length}
              </span>
            )}
          </button>
          
          {/* Clear Filters */}
          {(searchTerm || selectedUsers.length > 0 || filterTipoSistema !== 'todos' || filterFechaDesde || filterFechaHasta) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedUsers([]);
                setFilterTipoSistema('todos');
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo de Sistema
                </label>
                <select
                  value={filterTipoSistema}
                  onChange={(e) => setFilterTipoSistema(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todos">Todos los sistemas</option>
                  <option value="ON_GRID">On-Grid</option>
                  <option value="OFF_GRID">Off-Grid</option>
                  <option value="HIBRIDO">Híbrido</option>
                </select>
              </div>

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

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {/* Messages */}
        {message && (
          <div className={`p-4 border-b ${
            message.type === 'success' 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}>
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}
        
        <div 
          className="overflow-x-auto bg-white dark:bg-gray-800"
          style={{ height: 'calc(100vh - 300px)', maxHeight: '600px' }}
        >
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
                  ID Cotización
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Sistema
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                  Creado Por
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                  Editado Por
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                  Fecha
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedQuotations.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {totalItems === 0 ? 'No se encontraron cotizaciones' : 'No hay registros en esta página'}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedQuotations.map((quotation) => {
                  const systemTypeLabel = quotation.systemType === 'ON_GRID' ? 'ON GRID' : 
                                         quotation.systemType === 'OFF_GRID' ? 'OFF GRID' : 'HÍBRIDO';
                  return (
                  <tr key={quotation.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {quotation.clientName}
                          </div>
                        </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {quotation.clientDocument || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-mono text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        #{quotation.id?.slice(-8).toUpperCase() || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <div>
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {systemTypeLabel}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {quotation.potenciaKWh !== undefined
                              ? String(quotation.potenciaKWh)
                              : (quotation.systemCapacity || 'No especificado')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Mail className="w-3 h-3" />
                          {quotation.clientEmail || 'No especificado'}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Phone className="w-3 h-3" />
                          {quotation.clientPhone || 'No especificado'}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                        {quotation.items.length} productos
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-sm font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">
                        {formatCurrency(quotation.total)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {quotation.createdByPhotoURL ? (
                          <img
                            src={quotation.createdByPhotoURL}
                            alt={quotation.createdByName || 'Usuario'}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                            <span className="text-white font-medium text-xs">
                              {(() => {
                                const nameParts = (quotation.createdByName || 'Usuario Desconocido').split(' ');
                                const firstInitial = nameParts[0]?.[0] || 'U';
                                const lastInitial = nameParts[1]?.[0] || 'U';
                                return `${firstInitial}${lastInitial}`.toUpperCase();
                              })()}
                            </span>
                          </div>
                        )}
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {quotation.createdByName || quotation.createdBy || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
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
                              <div className="w-7 h-7 rounded-full bg-orange-600 flex items-center justify-center">
                                <span className="text-white font-medium text-xs">
                                  {(() => {
                                    const nameParts = (quotation.updatedByName || 'Usuario Desconocido').split(' ');
                                    const firstInitial = nameParts[0]?.[0] || 'U';
                                    const lastInitial = nameParts[1]?.[0] || 'U';
                                    return `${firstInitial}${lastInitial}`.toUpperCase();
                                  })()}
                                </span>
                              </div>
                            )}
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {quotation.updatedByName || quotation.updatedBy || 'N/A'}
                            </div>
                          </>
                        ) : (
                          <span className="text-sm text-gray-400 dark:text-gray-500">
                            No editado
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(quotation.status)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {formatDate(quotation.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onView(quotation)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(quotation)}
                          disabled={pdfLoading[quotation.id!]}
                          className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Descargar PDF"
                        >
                          {pdfLoading[quotation.id!] ? (
                            <div className="w-4 h-4 animate-spin border-2 border-purple-600 border-t-transparent rounded-full"></div>
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                        {quotation.status === 'sin_terminar' && (
                          <button
                            type="button"
                            onClick={() => onEdit(quotation)}
                            className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {quotation.status === 'aprobada' && isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMarkAsSold(quotation.id!, quotation.clientName)}
                              disabled={loading[quotation.id!]}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Marcar como vendido"
                            >
                              <DollarSign className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-pulse' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTerminate(quotation.id!, quotation.clientName)}
                              disabled={loading[quotation.id!]}
                              className="p-1.5 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Sin terminar"
                            >
                              <RotateCcw className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-spin' : ''}`} />
                            </button>
                          </>
                        )}
                        {quotation.status === 'finalizada' && isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleRevertSold(quotation.id!, quotation.clientName)}
                            disabled={loading[quotation.id!]}
                            className="p-1.5 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Devolver a borrador"
                          >
                            <RotateCcw className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-spin' : ''}`} />
                          </button>
                        )}
                        {quotation.status === 'vendido' && isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleRevertSold(quotation.id!, quotation.clientName)}
                            disabled={loading[quotation.id!]}
                            className="p-1.5 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Devolver a borrador"
                          >
                            <RotateCcw className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-spin' : ''}`} />
                          </button>
                        )}
                        {shouldShowDeleteButton && (
                          <button
                            type="button"
                            onClick={() => handleDelete(quotation.id!, quotation.clientName)}
                            disabled={loading[quotation.id!]}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Eliminar"
                          >
                            <Trash2 className={`w-4 h-4 ${loading[quotation.id!] ? 'animate-spin' : ''}`} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalItems > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Items per page selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">Mostrar:</span>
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
