import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getCotizacionById,
  updateCotizacionEstado,
  deleteCotizacion,
  formatCotizacionDate,
  type Cotizacion,
} from '../services/cotizacionesService';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Zap,
  DollarSign,
  FileText,
  Calendar,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';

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
        <button
          onClick={handleDelete}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <Trash2 className="w-5 h-5" />
          Eliminar
        </button>
      </div>

      {/* Título y Estado */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Cotización #{cotizacion.id.slice(0, 8)}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {formatCotizacionDate(cotizacion.createdAt)}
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

      {/* Información del Cliente */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Información del Cliente
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoItem icon={User} label="Nombre" value={cotizacion.clienteNombre} />
          <InfoItem icon={Mail} label="Email" value={cotizacion.clienteEmail} />
          <InfoItem icon={Phone} label="Teléfono" value={cotizacion.clienteTelefono || 'N/A'} />
          <InfoItem icon={MapPin} label="Dirección" value={cotizacion.clienteDireccion || 'N/A'} />
        </div>
      </div>

      {/* Detalles de la Cotización */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Detalles de la Cotización
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoItem
            icon={Zap}
            label="Potencia Requerida"
            value={cotizacion.potenciaRequerida ? `${cotizacion.potenciaRequerida} kW` : 'N/A'}
          />
          <InfoItem
            icon={FileText}
            label="Tipo de Instalación"
            value={cotizacion.tipoInstalacion || 'N/A'}
          />
          <InfoItem
            icon={DollarSign}
            label="Presupuesto"
            value={
              cotizacion.presupuesto
                ? `$${cotizacion.presupuesto.toLocaleString('es-CO')}`
                : 'N/A'
            }
            highlight
          />
        </div>

        {cotizacion.descripcion && (
          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Descripción
            </label>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              {cotizacion.descripcion}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente auxiliar para mostrar información
interface InfoItemProps {
  icon: any;
  label: string;
  value: string;
  highlight?: boolean;
}

function InfoItem({ icon: Icon, label, value, highlight }: InfoItemProps) {
  return (
    <div className={`p-4 rounded-xl ${highlight ? 'bg-green-50 dark:bg-green-900/10' : 'bg-gray-50 dark:bg-gray-800'}`}>
      <div className="flex items-center gap-3 mb-2">
        <Icon className={`w-5 h-5 ${highlight ? 'text-green-600' : 'text-gray-400'}`} />
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <p className={`text-lg font-semibold ${highlight ? 'text-green-700 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
        {value}
      </p>
    </div>
  );
}
