// src/components/clientes/ClientesTable.tsx
import { Edit2, Trash2, Eye } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

interface ClientesTableProps {
  clientes: Cliente[];
  onEdit: (cliente: Cliente) => void;
  onDelete: (cliente: Cliente) => void;
  onView?: (cliente: Cliente) => void;
  loading?: boolean;
}

export default function ClientesTable({
  clientes,
  onEdit,
  onDelete,
  onView,
  loading,
}: ClientesTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrador';

  const handleDelete = async (cliente: Cliente) => {
    const result = await Swal.fire({
      title: '¿Eliminar Cliente?',
      html: `¿Estás seguro de eliminar al cliente "<strong>${getNombreCompleto(cliente)}</strong>"?<br><br><small>Esta acción eliminará permanentemente el cliente y todos sus datos asociados. No se puede deshacer.</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      await onDelete(cliente);
      
      // Show success notification
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado!',
        text: `El cliente "${getNombreCompleto(cliente)}" ha sido eliminado`,
        timer: 2000,
        showConfirmButton: false,
        position: 'top-end',
        toast: true,
      });
    } catch (error: any) {
      // Show error notification
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el cliente',
        confirmButtonColor: '#ef4444',
      });
    }
  };

  /**
   * Obtiene el badge de estado del cliente
   */
  const getEstadoBadge = (estado: string) => {
    const styles = {
      activo: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      inactivo: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    };
    
    const labels = {
      activo: 'Activo',
      inactivo: 'Inactivo',
    };
    
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          styles[estado as keyof typeof styles] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {labels[estado as keyof typeof labels] || estado}
      </span>
    );
  };

  /**
   * Obtiene el nombre completo del cliente
   */
  const getNombreCompleto = (cliente: Cliente): string => {
    return `${cliente.nombre} ${cliente.apellido}`.trim();
  };

  // Estado de carga
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Cargando clientes...</p>
        </div>
      </div>
    );
  }

  // Estado vacío
  if (clientes.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="p-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            No hay clientes registrados. Crea tu primer cliente para comenzar.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Nombre Completo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Cédula
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Celular
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Ciudad
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {clientes.map((cliente) => (
              <tr
                key={cliente.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {getNombreCompleto(cliente)}
                    </div>
                    {cliente.apodo && (
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        "{cliente.apodo}"
                      </div>
                    )}
                    {cliente.email && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {cliente.email}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{cliente.cedula}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{cliente.celular}</div>
                  {cliente.telefono && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {cliente.telefono}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">
                    {cliente.ciudad || '-'}
                  </div>
                  {cliente.barrio && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {cliente.barrio}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{getEstadoBadge(cliente.estado)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    {onView && (
                      <button
                        onClick={() => onView(cliente)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        title="Ver detalle"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(cliente)}
                      className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(cliente)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

