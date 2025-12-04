import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getCotizacionById,
  updateCotizacionEstado,
  deleteCotizacion,
  formatCurrency,
  getWhatsAppUrl,
} from '../services/cotizacionesService';
import type { Cotizacion } from '../types/cotizacion';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  MessageCircle,
  Zap,
  DollarSign,
  TrendingUp,
  FileCheck,
  Download,
} from 'lucide-react';

// Helper para formatear fechas
const formatDate = (date: any) => {
  if (!date) return '-';
  
  try {
    let dateObj: Date;
    
    if (date.toDate) {
      dateObj = date.toDate();
    } else if (typeof date === 'string') {
      dateObj = new Date(date);
    } else {
      return '-';
    }
    
    return dateObj.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
};

export default function CotizacionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadCotizacion();
  }, [id]);

  const loadCotizacion = async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const data = await getCotizacionById(id);
      setCotizacion(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar cotización');
    } finally {
      setLoading(false);
    }
  };

  const handleEstadoChange = async (nuevoEstado: 'pendiente' | 'en_revision' | 'terminado') => {
    if (!id || !cotizacion) return;

    try {
      setUpdating(true);
      await updateCotizacionEstado(id, nuevoEstado);
      setCotizacion({ ...cotizacion, estado: nuevoEstado });
    } catch (err: any) {
      alert(err.message || 'Error al actualizar estado');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !cotizacion) return;

    if (!confirm(`¿Estás seguro de eliminar esta cotización?`)) {
      return;
    }

    try {
      await deleteCotizacion(id);
      navigate('/cotizaciones');
    } catch (err: any) {
      alert(err.message || 'Error al eliminar cotización');
    }
  };

  const getEstadoInfo = (estado: string) => {
    const estados = {
      pendiente: {
        color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
        icon: Clock,
        label: 'Pendiente',
      },
      en_revision: {
        color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
        icon: AlertCircle,
        label: 'En Revisión',
      },
      terminado: {
        color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
        icon: CheckCircle,
        label: 'Terminado',
      },
    };

    return estados[estado as keyof typeof estados] || estados.pendiente;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Cargando cotización...</p>
        </div>
      </div>
    );
  }

  if (error || !cotizacion) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/cotizaciones')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a cotizaciones
        </button>
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-6">
          <p className="text-red-700 dark:text-red-300 text-lg">{error || 'Cotización no encontrada'}</p>
        </div>
      </div>
    );
  }

  const estadoInfo = getEstadoInfo(cotizacion.estado);
  const EstadoIcon = estadoInfo.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/cotizaciones')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a cotizaciones
        </button>
        <div className="flex gap-3">
          {cotizacion.telefonoCliente && (
            <a
              href={getWhatsAppUrl(cotizacion.telefonoCliente, `Hola ${cotizacion.nombreCliente}, te contacto sobre tu cotización solar.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              WhatsApp
            </a>
          )}
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            Eliminar
          </button>
        </div>
      </div>

      {/* Título y Estado */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Cotización #{cotizacion.id?.slice(0, 8) || 'N/A'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {formatDate(cotizacion.creadoEn)}
            </p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${estadoInfo.color}`}>
            <EstadoIcon className="w-5 h-5" />
            <span className="font-semibold">{estadoInfo.label}</span>
          </div>
        </div>

        {/* Cambiar Estado */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Cambiar Estado
          </label>
          <div className="flex gap-3">
            <button
              onClick={() => handleEstadoChange('pendiente')}
              disabled={updating || cotizacion.estado === 'pendiente'}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                cotizacion.estado === 'pendiente'
                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Clock className="w-5 h-5 mx-auto mb-1" />
              Pendiente
            </button>
            <button
              onClick={() => handleEstadoChange('en_revision')}
              disabled={updating || cotizacion.estado === 'en_revision'}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                cotizacion.estado === 'en_revision'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <AlertCircle className="w-5 h-5 mx-auto mb-1" />
              En Revisión
            </button>
            <button
              onClick={() => handleEstadoChange('terminado')}
              disabled={updating || cotizacion.estado === 'terminado'}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                cotizacion.estado === 'terminado'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <CheckCircle className="w-5 h-5 mx-auto mb-1" />
              Terminado
            </button>
          </div>
        </div>
      </div>

      {/* Grid de 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Información del Cliente */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Información del Cliente
          </h2>
          <div className="space-y-3">
            <InfoItem icon={User} label="Nombre" value={cotizacion.nombreCliente} />
            <InfoItem icon={Mail} label="Email" value={cotizacion.emailCliente} />
            {cotizacion.telefonoCliente && (
              <InfoItem icon={Phone} label="Teléfono" value={cotizacion.telefonoCliente} />
            )}
            {cotizacion.documento && (
              <InfoItem icon={FileText} label="Documento" value={cotizacion.documento} />
            )}
          </div>
        </div>

        {/* Factura PDF */}
        {cotizacion.pdfFactura && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/10 dark:to-blue-900/10 rounded-2xl shadow-sm border border-purple-200 dark:border-purple-800 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-purple-600" />
              Factura Adjunta
            </h2>
            <div className="space-y-4">
              {cotizacion.metadata && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p><strong>Archivo:</strong> {cotizacion.metadata.archivo}</p>
                  <p><strong>Tamaño:</strong> {cotizacion.metadata?.tamano ? (cotizacion.metadata.tamano / 1024).toFixed(2) : '0'} KB</p>
                </div>
              )}
              <a
                href={cotizacion.pdfFactura}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
              >
                <Download className="w-5 h-5" />
                Ver / Descargar Factura PDF
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Datos de la Factura */}
      {cotizacion.datosFactura && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Datos de la Factura Actual
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatBox
              label="Consumo Mensual"
              value={`${cotizacion.datosFactura.consumoKwh} kWh`}
              icon={Zap}
              color="blue"
            />
            <StatBox
              label="Costo Total"
              value={formatCurrency(cotizacion.datosFactura.costoTotal)}
              icon={DollarSign}
              color="red"
            />
            <StatBox
              label="Alumbrado Público"
              value={formatCurrency(cotizacion.datosFactura.alumbradoPublico)}
              icon={FileText}
              color="gray"
            />
          </div>
          {cotizacion.datosFactura.periodo && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              <strong>Período:</strong> {cotizacion.datosFactura.periodo}
            </p>
          )}
        </div>
      )}

      {/* Resumen de la Cotización Solar */}
      {cotizacion.cotizacion && (
        <>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl shadow-sm border border-green-200 dark:border-green-800 p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              💡 Propuesta de Sistema Solar
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatBox
                label="Potencia Recomendada"
                value={cotizacion.cotizacion.potenciaRecomendadaTexto || 'N/A'}
                icon={Zap}
                color="yellow"
              />
              <StatBox
                label="Inversión Total"
                value={formatCurrency(cotizacion.cotizacion.costos?.total)}
                icon={DollarSign}
                color="green"
                highlight
              />
              <StatBox
                label="Ahorro Mensual"
                value={formatCurrency(cotizacion.cotizacion.ahorros?.ahorroMensual)}
                icon={TrendingUp}
                color="blue"
              />
              <StatBox
                label="Retorno de Inversión"
                value={cotizacion.cotizacion.ahorros?.retornoInversionTexto || 'N/A'}
                icon={CheckCircle}
                color="purple"
              />
            </div>

            {cotizacion.cotizacion.ahorros && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4">
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  🎯 Reducción de Energía: {cotizacion.cotizacion.ahorros.reduccionEnergia}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ahorro anual estimado: <strong className="text-green-600">{formatCurrency(cotizacion.cotizacion.ahorros.ahorroAnual)}</strong>
                </p>
                {cotizacion.cotizacion.ahorros.notaImportante && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">
                    ⚠️ {cotizacion.cotizacion.ahorros.notaImportante}
                  </p>
                )}
              </div>
            )}

            {cotizacion.recomendacion && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border-l-4 border-blue-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {cotizacion.recomendacion}
                </p>
              </div>
            )}
          </div>

          {/* Proyecciones a Futuro */}
          {cotizacion.cotizacion.proyecciones && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                📊 Proyecciones de Ahorro
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Período
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Con Paneles
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Sin Paneles
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Ahorro
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        ROI %
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {Object.entries(cotizacion.cotizacion.proyecciones).map(([periodo, datos]) => (
                      <tr key={periodo} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                          {periodo.replace('ano', 'Año ')}
                        </td>
                        <td className="px-4 py-3 text-sm text-right text-gray-600 dark:text-gray-400">
                          {formatCurrency(datos.costoConPaneles)}
                        </td>
                        <td className="px-4 py-3 text-sm text-right text-gray-600 dark:text-gray-400">
                          {formatCurrency(datos.costoSinPaneles)}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-green-600 dark:text-green-400">
                          {formatCurrency(datos.ahorro)}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-blue-600 dark:text-blue-400">
                          {datos.recuperacionInversion.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Notas */}
          {cotizacion.cotizacion.notas && cotizacion.cotizacion.notas.length > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/10 rounded-2xl shadow-sm border border-yellow-200 dark:border-yellow-800 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                📝 Notas Importantes
              </h3>
              <ul className="space-y-2">
                {cotizacion.cotizacion.notas.map((nota, index) => (
                  <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                    {nota}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Componente auxiliar para mostrar información
interface InfoItemProps {
  icon: any;
  label: string;
  value: string;
}

function InfoItem({ icon: Icon, label, value }: InfoItemProps) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-5 h-5 text-gray-400 mt-0.5" />
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

// Componente auxiliar para cajas de estadísticas
interface StatBoxProps {
  label: string;
  value: string;
  icon: any;
  color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray';
  highlight?: boolean;
}

function StatBox({ label, value, icon: Icon, color, highlight }: StatBoxProps) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    gray: 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  };

  return (
    <div className={`p-4 rounded-xl ${highlight ? 'ring-2 ring-green-500' : ''} ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-5 h-5" />
        <p className="text-xs font-medium opacity-80">{label}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
