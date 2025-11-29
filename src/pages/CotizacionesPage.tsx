import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCotizaciones,
  updateCotizacionEstado,
  deleteCotizacion,
  isToday,
  formatCotizacionDate,
  type Cotizacion,
} from '../services/cotizacionesService';
import {
  FileText,
  Eye,
  Trash2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function CotizacionesPage() {
  const navigate = useNavigate();
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadCotizaciones();
  }, []);

  const loadCotizaciones = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCotizaciones();
      setCotizaciones(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar cotizaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleEstadoChange = async (id: string, nuevoEstado: 'pendiente' | 'en_revision' | 'terminado') => {
    try {
      setUpdatingId(id);
      await updateCotizacionEstado(id, nuevoEstado);
      // Actualizar localmente
      setCotizaciones(prev =>
        prev.map(cot => (cot.id === id ? { ...cot, estado: nuevoEstado } : cot))
      );
    } catch (err: any) {
      alert(err.message || 'Error al actualizar estado');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string, clienteNombre: string) => {
    if (!confirm(`¿Estás seguro de eliminar la cotización de ${clienteNombre}?`)) {
      return;
    }

    try {
      await deleteCotizacion(id);
      setCotizaciones(prev => prev.filter(cot => cot.id !== id));
    } catch (err: any) {
      alert(err.message || 'Error al eliminar cotización');
    }
  };

  const handleViewDetail = (id: string) => {
    navigate(`/cotizaciones/${id}`);
  };

  // Calcular paginación
  const totalPages = Math.ceil(cotizaciones.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCotizaciones = cotizaciones.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Cargando cotizaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Cotizaciones
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestiona todas las cotizaciones de tus clientes
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl px-6 py-3 border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{cotizaciones.length}</p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Tabla de Cotizaciones */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        {cotizaciones.length === 0 ? (
          <div className="p-16 text-center">
            <FileText className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No hay cotizaciones disponibles
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Presupuesto
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                {currentCotizaciones.map((cotizacion) => (
                  <tr
                    key={cotizacion.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {cotizacion.clienteNombre}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {cotizacion.clienteEmail}
                          </p>
                        </div>
                        {isToday(cotizacion.createdAt) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
                            <Sparkles className="w-3 h-3" />
                            Nueva
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatCotizacionDate(cotizacion.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                      {cotizacion.presupuesto
                        ? `$${cotizacion.presupuesto.toLocaleString('es-CO')}`
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={cotizacion.estado}
                        onChange={(e) =>
                          handleEstadoChange(
                            cotizacion.id,
                            e.target.value as 'pendiente' | 'en_revision' | 'terminado'
                          )
                        }
                        disabled={updatingId === cotizacion.id}
                        className="text-sm rounded-lg border-0 bg-transparent font-medium cursor-pointer focus:ring-2 focus:ring-primary"
                      >
                        <option value="pendiente">⏰ Pendiente</option>
                        <option value="en_revision">🔍 En Revisión</option>
                        <option value="terminado">✅ Terminado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewDetail(cotizacion.id)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cotizacion.id, cotizacion.clienteNombre)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 px-6 py-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Mostrando <span className="font-medium text-gray-900 dark:text-white">{startIndex + 1}</span> a{' '}
            <span className="font-medium text-gray-900 dark:text-white">{Math.min(endIndex, cotizaciones.length)}</span> de{' '}
            <span className="font-medium text-gray-900 dark:text-white">{cotizaciones.length}</span> cotizaciones
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-primary text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
