// src/components/clientes/ClienteDetailModal.tsx
import { X, User, Phone, MapPin, Calendar, UserCheck, MessageCircle } from 'lucide-react';
import type { Cliente } from '../../types/cliente';

interface ClienteDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  cliente: Cliente | null;
}

export default function ClienteDetailModal({
  isOpen,
  onClose,
  cliente,
}: ClienteDetailModalProps) {
  if (!isOpen || !cliente) return null;

  /**
   * Formatea una fecha de Firestore
   */
  const formatDate = (date: any) => {
    if (!date) return 'No disponible';
    
    try {
      let dateObj: Date;
      
      if (date.toDate) {
        dateObj = date.toDate();
      } else if (typeof date === 'string') {
        dateObj = new Date(date);
      } else {
        return 'No disponible';
      }
      
      return dateObj.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'No disponible';
    }
  };

  /**
   * Obtiene el nombre completo del cliente
   */
  const getNombreCompleto = (): string => {
    return `${cliente.nombre} ${cliente.apellido}`.trim();
  };

  /**
   * Formatea el número de teléfono para WhatsApp (elimina espacios, guiones, etc.)
   */
  const formatPhoneForWhatsApp = (phone: string): string => {
    // Eliminar todos los caracteres que no sean números
    const cleaned = phone.replace(/\D/g, '');
    return cleaned;
  };

  /**
   * Abre WhatsApp con el número del cliente
   */
  const handleWhatsAppClick = () => {
    const phoneNumber = formatPhoneForWhatsApp(cliente.celular);
    if (!phoneNumber) {
      alert('No se puede abrir WhatsApp: número de celular no válido');
      return;
    }

    // Mensaje predefinido opcional (puedes personalizarlo)
    const message = encodeURIComponent(
      `Hola ${cliente.nombre}, te contacto desde condominio360.`
    );

    // Abrir WhatsApp Web/App con el número y mensaje
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  /**
   * Obtiene el badge de estado
   */
  const getEstadoBadge = () => {
    const isActivo = cliente.estado === 'activo';
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${
          isActivo
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        }`}
      >
        {isActivo ? 'Activo' : 'Inactivo'}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {getNombreCompleto()}
              </h2>
              {cliente.apodo && (
                <p className="text-sm text-gray-500 dark:text-gray-400">"{cliente.apodo}"</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {getEstadoBadge()}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Información Personal */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Información Personal
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Nombre
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.nombre}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Apellido
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.apellido}</p>
              </div>
              {cliente.apodo && (
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Apodo
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.apodo}</p>
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Cédula
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1 font-mono">
                  {cliente.cedula}
                </p>
              </div>
            </div>
          </div>

          {/* Información de Contacto */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Phone className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Información de Contacto
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Celular
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-gray-900 dark:text-white font-mono">
                    {cliente.celular}
                  </p>
                  <button
                    onClick={handleWhatsAppClick}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors"
                    title="Enviar mensaje por WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </button>
                </div>
              </div>
              {cliente.telefono && (
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Teléfono
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white mt-1 font-mono">
                    {cliente.telefono}
                  </p>
                </div>
              )}
              {cliente.email && (
                <div className="md:col-span-2">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Email
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Información de Ubicación */}
          {(cliente.ciudad || cliente.barrio || cliente.direccion) && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Información de Ubicación
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                {cliente.ciudad && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Ciudad
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.ciudad}</p>
                  </div>
                )}
                {cliente.barrio && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Barrio
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">{cliente.barrio}</p>
                  </div>
                )}
                {cliente.direccion && (
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Dirección
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">
                      {cliente.direccion}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Información de Referencia */}
          {(cliente.referencia || cliente.telefonoReferencia) && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <UserCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Información de Referencia
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                {cliente.referencia && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Referencia
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">
                      {cliente.referencia}
                    </p>
                  </div>
                )}
                {cliente.telefonoReferencia && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Teléfono de Referencia
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1 font-mono">
                      {cliente.telefonoReferencia}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Información del Sistema
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Fecha de Creación
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1">
                  {formatDate(cliente.fechaCreacion)}
                </p>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Última Actualización
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1">
                  {formatDate(cliente.fechaActualizacion)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleWhatsAppClick}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Contactar por WhatsApp
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

