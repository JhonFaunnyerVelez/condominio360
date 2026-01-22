// src/pages/ClientesPage.tsx
import { useState, useEffect } from 'react';
import { UserPlus, Search, Users as UsersIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ClientesTable from '../components/clientes/ClientesTable';
import ClienteModal from '../components/clientes/ClienteModal';
import ClienteDetailModal from '../components/clientes/ClienteDetailModal';
import type { Cliente, CreateClienteInput, UpdateClienteInput } from '../types/cliente';
import {
  obtenerClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} from '../services/clientesService';
import { notifications } from '../services/notifications.service';

export default function ClientesPage() {
  const { user: currentUser } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  /**
   * Carga los clientes al montar el componente
   */
  useEffect(() => {
    loadClientes();
  }, []);

  /**
   * Filtra los clientes cuando cambia el término de búsqueda
   */
  useEffect(() => {
    filterClientes();
  }, [searchTerm, clientes]);

  /**
   * Carga todos los clientes de la organización
   */
  const loadClientes = async () => {
    try {
      setLoading(true);
      const data = await obtenerClientes('cosolar');
      setClientes(data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtra los clientes según el término de búsqueda
   */
  const filterClientes = () => {
    if (!searchTerm.trim()) {
      setFilteredClientes(clientes);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = clientes.filter(
      (cliente) =>
        cliente.nombre.toLowerCase().includes(term) ||
        cliente.apellido.toLowerCase().includes(term) ||
        `${cliente.nombre} ${cliente.apellido}`.toLowerCase().includes(term) ||
        cliente.cedula.toLowerCase().includes(term) ||
        cliente.celular.toLowerCase().includes(term) ||
        cliente.email?.toLowerCase().includes(term) ||
        cliente.ciudad?.toLowerCase().includes(term) ||
        cliente.barrio?.toLowerCase().includes(term) ||
        cliente.apodo?.toLowerCase().includes(term)
    );
    setFilteredClientes(filtered);
  };

  /**
   * Abre el modal para crear un nuevo cliente
   */
  const handleCreateCliente = () => {
    setSelectedCliente(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  /**
   * Abre el modal para editar un cliente existente
   */
  const handleEditCliente = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  /**
   * Guarda un cliente (crear o actualizar)
   */
  const handleSaveCliente = async (data: CreateClienteInput | UpdateClienteInput) => {
    try {
      if (modalMode === 'create') {
        await crearCliente(
          data as CreateClienteInput,
          'cosolar',
          currentUser?.uid || 'system'
        );
        await notifications.showSuccess('¡Cliente Creado!', `El cliente "${data.nombre} ${data.apellido}" ha sido creado exitosamente`);
      } else if (selectedCliente) {
        await actualizarCliente(
          selectedCliente.id,
          data as UpdateClienteInput,
          currentUser?.uid || 'system'
        );
        await notifications.showSuccess('¡Cliente Actualizado!', `El cliente "${data.nombre || selectedCliente.nombre} ${data.apellido || selectedCliente.apellido}" ha sido actualizado exitosamente`);
      }
      await loadClientes();
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Error al guardar cliente:', error);
      throw error;
    }
  };

  /**
   * Abre el modal de detalles del cliente
   */
  const handleViewCliente = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setIsDetailModalOpen(true);
  };

  /**
   * Elimina un cliente después de confirmar
   */
  const handleDeleteCliente = async (cliente: Cliente) => {
    const nombreCompleto = `${cliente.nombre} ${cliente.apellido}`;
    if (
      !confirm(
        `¿Estás seguro de eliminar a ${nombreCompleto}? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    try {
      await eliminarCliente(cliente.id, currentUser?.uid);
      await loadClientes();
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      alert('Error al eliminar cliente');
    }
  };

  /**
   * Calcula las estadísticas de clientes
   */
  const stats = {
    total: clientes.length,
    activos: clientes.filter((c) => c.estado === 'activo').length,
    inactivos: clientes.filter((c) => c.estado === 'inactivo').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <UsersIcon className="w-8 h-8" />
            Gestión de Clientes
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Administra la información de tus clientes
          </p>
        </div>
        <button
          onClick={handleCreateCliente}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          Nuevo Cliente
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Clientes</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {stats.total}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Activos</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
            {stats.activos}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Inactivos</div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {stats.inactivos}
          </div>
        </div>
      </div>

      {/* Búsqueda */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nombre, cédula, celular, email, ciudad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      {/* Tabla de Clientes */}
      <ClientesTable
        clientes={filteredClientes}
        onEdit={handleEditCliente}
        onDelete={handleDeleteCliente}
        onView={handleViewCliente}
        loading={loading}
      />

      {/* Modal de Cliente (Crear/Editar) */}
      <ClienteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCliente}
        cliente={selectedCliente}
        mode={modalMode}
      />

      {/* Modal de Detalles del Cliente */}
      <ClienteDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        cliente={selectedCliente}
      />
    </div>
  );
}
