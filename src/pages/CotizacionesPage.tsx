import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCotizaciones,
  updateCotizacionEstado,
  deleteCotizacion,
  isToday,
  formatCurrency,
  getWhatsAppUrl,
  type Cotizacion,
} from '../services/cotizacionesService';
import {
  FileText,
  Eye,
  Trash2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  FileCheck,
  Zap,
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Cotizaciones
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestiona todas las cotizaciones de tus clientes
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl px-6 py-4 border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Cotizaciones</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{cotizaciones.length}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-xl px-6 py-4 border border-yellow-300 dark:border-yellow-700 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-yellow-600 dark:text-yellow-300" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">Nuevas Hoy</p>
          </div>
          <p className="text-3xl font-bold text-yellow-900 dark:text-yellow-50">
            {cotizaciones.filter(c => isToday(c.creadoEn)).length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/30 dark:to-red-900/30 rounded-xl px-6 py-4 border border-orange-300 dark:border-orange-700 shadow-sm">
          <p className="text-sm text-orange-800 dark:text-orange-200 font-medium mb-1">Pendientes</p>
          <p className="text-3xl font-bold text-orange-900 dark:text-orange-50">
            {cotizaciones.filter(c => c.estado === 'pendiente').length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 rounded-xl px-6 py-4 border border-green-300 dark:border-green-700 shadow-sm">
          <p className="text-sm text-green-800 dark:text-green-200 font-medium mb-1">Terminadas</p>
          <p className="text-3xl font-bold text-green-900 dark:text-green-50">
            {cotizaciones.filter(c => c.estado === 'terminado').length}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Tabla de Cotizaciones */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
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
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Consumo / Potencia
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Inversión
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Ahorro Mensual
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
                {currentCotizaciones.map((cotizacion) => (
                  <tr
                    key={cotizacion.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 dark:text-white">
                              {cotizacion.nombreCliente}
                            </p>
                            {isToday(cotizacion.creadoEn) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
                                <Sparkles className="w-3 h-3" />
                                Nueva
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {cotizacion.emailCliente}
                          </p>
                          {cotizacion.telefonoCliente && (
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              📱 {cotizacion.telefonoCliente}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {cotizacion.datosFactura?.consumoKwh || 'N/A'} kWh/mes
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          {cotizacion.cotizacion?.potenciaRecomendadaTexto || 'N/A'}
                        </p>
                        {cotizacion.pdfFactura && (
                          <span className="inline-flex items-center gap-1 mt-1 text-xs text-purple-600 dark:text-purple-400">
                            <FileCheck className="w-3 h-3" />
                            Con factura
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(cotizacion.cotizacion?.costos?.total)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        ROI: {cotizacion.cotizacion?.ahorros?.retornoInversionTexto || 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        {formatCurrency(cotizacion.cotizacion?.ahorros?.ahorroMensual)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {cotizacion.cotizacion?.ahorros?.reduccionEnergia || '0%'} reducción
                      </p>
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
                        className="text-sm rounded-lg px-3 py-1.5 font-medium cursor-pointer focus:ring-2 focus:ring-primary bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100"
                      >
                        <option value="pendiente">⏰ Pendiente</option>
                        <option value="en_revision">🔍 En Revisión</option>
                        <option value="terminado">✅ Terminado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Botón Ver Factura - Siempre visible */}
                        {cotizacion.pdfFactura ? (
                          <a
                            href={cotizacion.pdfFactura}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition-colors border border-purple-300 dark:border-purple-700"
                            title="Ver factura PDF"
                          >
                            <FileCheck className="w-5 h-5" />
                          </a>
                        ) : (
                          <button
                            disabled
                            className="p-2 text-slate-300 dark:text-slate-600 rounded-lg cursor-not-allowed opacity-50"
                            title="Sin factura adjunta"
                          >
                            <FileCheck className="w-5 h-5" />
                          </button>
                        )}
                        
                        {/* Botón WhatsApp */}
                        {cotizacion.telefonoCliente && (
                          <a
                            href={getWhatsAppUrl(cotizacion.telefonoCliente, cotizacion.nombreCliente, cotizacion.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                            title="Contactar por WhatsApp"
                          >
                            <MessageCircle className="w-5 h-5" />
                          </a>
                        )}
                        
                        {/* Botón Ver Detalle */}
                        <button
                          onClick={() => handleViewDetail(cotizacion.id)}
                          className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          title="Ver detalle completo"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        
                        {/* Botón Eliminar */}
                        <button
                          onClick={() => handleDelete(cotizacion.id, cotizacion.nombreCliente)}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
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
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 px-6 py-4">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Mostrando <span className="font-medium text-slate-900 dark:text-white">{startIndex + 1}</span> a{' '}
            <span className="font-medium text-slate-900 dark:text-white">{Math.min(endIndex, cotizaciones.length)}</span> de{' '}
            <span className="font-medium text-slate-900 dark:text-white">{cotizaciones.length}</span> cotizaciones
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-primary text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
