// src/components/clientes/ClienteModal.tsx
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Cliente, CreateClienteInput, UpdateClienteInput, ClienteEstado } from '../../types/cliente';

interface ClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateClienteInput | UpdateClienteInput) => Promise<void>;
  cliente?: Cliente | null;
  mode: 'create' | 'edit';
}

export default function ClienteModal({
  isOpen,
  onClose,
  onSave,
  cliente,
  mode,
}: ClienteModalProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    apodo: '',
    cedula: '',
    celular: '',
    telefono: '',
    email: '',
    ciudad: '',
    barrio: '',
    direccion: '',
    referencia: '',
    telefonoReferencia: '',
    estado: 'activo' as ClienteEstado,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Inicializa el formulario con los datos del cliente o valores vacíos
   */
  useEffect(() => {
    if (cliente && mode === 'edit') {
      setFormData({
        nombre: cliente.nombre || '',
        apellido: cliente.apellido || '',
        apodo: cliente.apodo || '',
        cedula: cliente.cedula || '',
        celular: cliente.celular || '',
        telefono: cliente.telefono || '',
        email: cliente.email || '',
        ciudad: cliente.ciudad || '',
        barrio: cliente.barrio || '',
        direccion: cliente.direccion || '',
        referencia: cliente.referencia || '',
        telefonoReferencia: cliente.telefonoReferencia || '',
        estado: cliente.estado || 'activo',
      });
    } else {
      setFormData({
        nombre: '',
        apellido: '',
        apodo: '',
        cedula: '',
        celular: '',
        telefono: '',
        email: '',
        ciudad: '',
        barrio: '',
        direccion: '',
        referencia: '',
        telefonoReferencia: '',
        estado: 'activo',
      });
    }
    setError('');
  }, [cliente, mode, isOpen]);

  /**
   * Valida el formulario antes de enviar
   */
  const validateForm = (): boolean => {
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres');
      return false;
    }

    if (!formData.apellido.trim() || formData.apellido.trim().length < 2) {
      setError('El apellido debe tener al menos 2 caracteres');
      return false;
    }

    if (!formData.cedula.trim() || formData.cedula.trim().length < 5) {
      setError('La cédula debe tener al menos 5 caracteres');
      return false;
    }

    if (!formData.celular.trim() || formData.celular.trim().length < 7) {
      setError('El celular debe tener al menos 7 caracteres');
      return false;
    }

    if (formData.email && formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        setError('El email no es válido');
        return false;
      }
    }

    return true;
  };

  /**
   * Maneja el envío del formulario
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!validateForm()) {
        setLoading(false);
        return;
      }

      if (mode === 'create') {
        const createData: CreateClienteInput = {
          nombre: formData.nombre.trim(),
          apellido: formData.apellido.trim(),
          apodo: formData.apodo.trim() || undefined,
          cedula: formData.cedula.trim(),
          celular: formData.celular.trim(),
          telefono: formData.telefono.trim() || undefined,
          email: formData.email.trim() || undefined,
          ciudad: formData.ciudad.trim() || undefined,
          barrio: formData.barrio.trim() || undefined,
          direccion: formData.direccion.trim() || undefined,
          referencia: formData.referencia.trim() || undefined,
          telefonoReferencia: formData.telefonoReferencia.trim() || undefined,
          estado: formData.estado,
        };
        await onSave(createData);
      } else {
        const updateData: UpdateClienteInput = {
          nombre: formData.nombre.trim(),
          apellido: formData.apellido.trim(),
          apodo: formData.apodo.trim() || undefined,
          cedula: formData.cedula.trim(),
          celular: formData.celular.trim(),
          telefono: formData.telefono.trim() || undefined,
          email: formData.email.trim() || undefined,
          ciudad: formData.ciudad.trim() || undefined,
          barrio: formData.barrio.trim() || undefined,
          direccion: formData.direccion.trim() || undefined,
          referencia: formData.referencia.trim() || undefined,
          telefonoReferencia: formData.telefonoReferencia.trim() || undefined,
          estado: formData.estado,
        };
        await onSave(updateData);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al guardar cliente');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Crear Nuevo Cliente' : 'Editar Cliente'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Información Personal */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Información Personal
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Juan"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Apellido *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={formData.apellido}
                  onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Pérez"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Apodo
                </label>
                <input
                  type="text"
                  value={formData.apodo}
                  onChange={(e) => setFormData({ ...formData, apodo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Juancho"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cédula *
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={formData.cedula}
                  onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: 1234567890"
                />
              </div>
            </div>
          </div>

          {/* Información de Contacto */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Información de Contacto
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Celular *
                </label>
                <input
                  type="tel"
                  required
                  minLength={7}
                  value={formData.celular}
                  onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: 3001234567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: 6012345678"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: juan.perez@correo.com"
                />
              </div>
            </div>
          </div>

          {/* Información de Ubicación */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Información de Ubicación
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Bogotá"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Barrio
                </label>
                <input
                  type="text"
                  value={formData.barrio}
                  onChange={(e) => setFormData({ ...formData, barrio: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Chapinero"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Dirección
                </label>
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Calle 123 #45-67"
                />
              </div>
            </div>
          </div>

          {/* Información de Referencia */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Información de Referencia
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Referencia
                </label>
                <input
                  type="text"
                  value={formData.referencia}
                  onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: Nombre de contacto de referencia"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Teléfono de Referencia
                </label>
                <input
                  type="tel"
                  value={formData.telefonoReferencia}
                  onChange={(e) =>
                    setFormData({ ...formData, telefonoReferencia: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ej: 3009876543"
                />
              </div>
            </div>
          </div>

          {/* Estado */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Estado</h3>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.estado === 'activo'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      estado: e.target.checked ? 'activo' : 'inactivo',
                    })
                  }
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Cliente Activo
                </span>
              </label>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formData.estado === 'activo'
                  ? 'El cliente está activo y puede realizar operaciones'
                  : 'El cliente está inactivo'}
              </span>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Guardando...' : mode === 'create' ? 'Crear Cliente' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

