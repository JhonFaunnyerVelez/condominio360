// src/modules/users/components/AdminCreateUserForm.tsx
import { useState, useEffect } from 'react';
import { UserPlus, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { createTemporaryUser } from '../services/userService';
import { getBranches as getSucursales } from '../../../services/branchesService';
import { getCargos } from '../../../services/cargosService';
import type { CreateUserInput, UserRole } from '../types/UserTypes';
import { isValidEmail } from '../utils/userConverters';

const areas = [
  { value: 'gerencia', label: 'Gerencia / Dirección / Administración' },
  { value: 'comercial', label: 'Comercial y Atención al Cliente' },
  { value: 'marketing', label: 'Marketing y Comunicaciones' },
  { value: 'ingenieria', label: 'Ingeniería y Diseño' },
  { value: 'proyectos', label: 'Proyectos e Instalaciones (Operaciones)' },
  { value: 'compras', label: 'Compras, Logística y Bodega' },
  { value: 'servicio_tecnico', label: 'Servicio Técnico y Mantenimiento (O&M)' },
  { value: 'administracion_finanzas', label: 'Administración y Finanzas' },
  { value: 'contabilidad', label: 'Contabilidad y Tributario' },
  { value: 'talento_humano', label: 'Talento Humano (RRHH)' },
  { value: 'sst', label: 'SST / HSEQ (Seguridad y Salud en el Trabajo + Calidad)' },
  { value: 'legal', label: 'Legal y Cumplimiento' },
  { value: 'ti_sistemas', label: 'TI / Sistemas (y Automatización)' },
];

interface AdminCreateUserFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function AdminCreateUserForm({
  onSuccess,
  onCancel,
}: AdminCreateUserFormProps) {
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdEmail, setCreatedEmail] = useState('');

  // Datos del formulario
  const [formData, setFormData] = useState({
    emailUsername: '', // Solo el username, sin @condominio360.com.co
    firstName: '',
    lastName: '',
    role: 'asesor' as UserRole,
    position: '',
    phone: '',
    branch: '',
    area: '',
  });

  // Listas para selects
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [cargos, setCargos] = useState<any[]>([]);

  useEffect(() => {
    loadSelectOptions();
  }, []);

  const loadSelectOptions = async () => {
    try {
      const [sucursalesData, cargosData] = await Promise.all([
        getSucursales('condominio360'),
        getCargos('condominio360'),
      ]);
      setSucursales(sucursalesData.filter((s: any) => s.isActive !== false));
      setCargos(cargosData.filter((c: any) => c.isActive !== false));
    } catch (err) {
      console.error('Error al cargar opciones:', err);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.emailUsername.trim()) {
      setError('El email es requerido');
      return false;
    }

    const fullEmail = `${formData.emailUsername.trim()}@condominio360.com.co`;
    if (!isValidEmail(fullEmail)) {
      setError('El email no es válido');
      return false;
    }

    if (!formData.firstName.trim()) {
      setError('El nombre es requerido');
      return false;
    }

    if (!formData.lastName.trim()) {
      setError('El apellido es requerido');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    if (!currentUser) {
      setError('No hay usuario autenticado');
      return;
    }

    setLoading(true);

    try {
      // Construir el email completo con @condominio360.com.co
      const fullEmail = `${formData.emailUsername.trim().toLowerCase()}@condominio360.com.co`;

      const userData: CreateUserInput = {
        email: fullEmail,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        role: formData.role,
        position: formData.position.trim(),
        phone: formData.phone.trim(),
        branch: formData.branch,
        area: formData.area,
        organizationId: 'condominio360',
        createdBy: currentUser.uid,
      };

      const result = await createTemporaryUser(userData);

      setSuccess(true);
      setCreatedEmail(result.email);

      // Limpiar formulario
      setFormData({
        emailUsername: '',
        firstName: '',
        lastName: '',
        role: 'asesor',
        position: '',
        phone: '',
        branch: '',
        area: '',
      });

      // Llamar callback de éxito
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }
    } catch (err: any) {
      console.error('Error al crear usuario:', err);
      setError(err.message || 'Error al crear usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
          <UserPlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Crear Usuario Temporal
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            El usuario recibirá un email para crear su contraseña
          </p>
        </div>
      </div>

      {/* Mensaje de éxito */}
      {success && (
        <div className="mb-6 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-green-700 dark:text-green-300 font-semibold">
              ¡Usuario creado exitosamente!
            </p>
            <p className="text-green-600 dark:text-green-400 text-sm mt-1">
              Notifica a <strong>{createdEmail}</strong> que su cuenta está lista.
              Debe ir al login e ingresar su email para crear su contraseña.
            </p>
          </div>
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Correo Electrónico *
          </label>
          <div className="relative">
            <input
              type="text"
              name="emailUsername"
              value={formData.emailUsername}
              onChange={handleChange}
              required
              className="w-full px-4 pr-44 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="cto"
            />
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
              <span className="text-gray-500 dark:text-gray-400 font-medium text-sm">
                @condominio360.com.co
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Solo ingresa el usuario
          </p>
        </div>

        {/* Nombre y Apellido */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nombre *
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Juan"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Apellido *
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Pérez"
            />
          </div>
        </div>

        {/* Rol y Cargo */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rol *
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="asesor">Asesor</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cargo
            </label>
            <select
              name="position"
              value={formData.position}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Seleccionar cargo</option>
              {cargos.map((cargo) => (
                <option key={cargo.id} value={cargo.name}>
                  {cargo.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Teléfono y Sucursal */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Teléfono
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="+57 300 123 4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sucursal
            </label>
            <select
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Seleccionar sucursal</option>
              {sucursales.map((sucursal) => (
                <option key={sucursal.id} value={sucursal.name}>
                  {sucursal.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Área */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Área
          </label>
          <select
            name="area"
            value={formData.area}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Seleccionar área</option>
            {areas.map((area) => (
              <option key={area.value} value={area.value}>
                {area.label}
              </option>
            ))}
          </select>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creando...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Crear Usuario</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
