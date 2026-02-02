// src/pages/ClientesPage.tsx
import { useState, useEffect } from 'react';
import { UserPlus, Search, Users as UsersIcon, Filter } from 'lucide-react';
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
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filter state
  const [estadoFilter, setEstadoFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos');
  const [showFilters, setShowFilters] = useState(false);

  /**
   * Carga los clientes al montar el componente
   */
  useEffect(() => {
    console.log('Componente ClientesPage montado, iniciando loadClientes...');
    loadClientes();
  }, []);

  /**
   * Depurar cambios en el estado de clientes
   */
  useEffect(() => {
    console.log('Estado de clientes actualizado:', { 
      total: clientes.length, 
      loading, 
      filtered: filteredClientes.length 
    });
  }, [clientes, loading, filteredClientes]);

  /**
   * Filtra los clientes cuando cambia el término de búsqueda o filtros
   */
  useEffect(() => {
    filterClientes();
  }, [searchTerm, clientes, estadoFilter]);

  /**
   * Reset page when filters change
   */
  useEffect(() => {
    setCurrentPage(1);
  }, [estadoFilter]);

  /**
   * Carga todos los clientes de la organización
   */
  const loadClientes = async () => {
    try {
      console.log('Iniciando carga de clientes...');
      setLoading(true);
      const data = await obtenerClientes('condominio360');
      console.log('Clientes cargados:', data);
      setClientes(data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    } finally {
      console.log('Finalizando carga de clientes, setLoading(false)');
      setLoading(false);
    }
  };

  /**
   * Filtra los clientes según búsqueda y estado
   */
  const filterClientes = () => {
    let filtered = clientes;

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter((cliente) =>
        cliente.nombre.toLowerCase().includes(searchLower) ||
        cliente.apellido.toLowerCase().includes(searchLower) ||
        cliente.cedula?.toLowerCase().includes(searchLower) ||
        cliente.celular?.toLowerCase().includes(searchLower) ||
        cliente.email?.toLowerCase().includes(searchLower) ||
        cliente.ciudad?.toLowerCase().includes(searchLower)
      );
    }

    // Filter by estado
    if (estadoFilter !== 'todos') {
      filtered = filtered.filter((cliente) => cliente.estado === estadoFilter);
    }

    setFilteredClientes(filtered);
  };

  // Pagination calculations
  const totalItems = filteredClientes.length;
  const currentClientes = filteredClientes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
          'condominio360',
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
      <div className="bg-gradient-to-r from-white via-emerald-100 to-emerald-500 dark:from-gray-900 dark:via-emerald-900 dark:to-emerald-600 rounded-lg shadow-sm border border-emerald-300 dark:border-emerald-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <UsersIcon className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Gestión de Clientes
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Administra la información de tus clientes ({clientes.length} clientes)
              </p>
            </div>
          </div>
          <button
            onClick={handleCreateCliente}
            className="group flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-sm text-gray-800 rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 border border-white/30 text-sm relative overflow-hidden hover:bg-gradient-to-r hover:from-emerald-50 hover:to-emerald-100 hover:border-emerald-300"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 group-hover:via-emerald-30/40"></span>
            <UserPlus className="w-4 h-4 transition-all duration-300 group-hover:rotate-90 group-hover:text-emerald-600" />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-emerald-700">Nuevo Cliente</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Clientes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
              <UsersIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Activos</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{stats.activos}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Inactivos</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{stats.inactivos}</p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <div className="w-6 h-6 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        {/* Search and Filter Row */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, cédula, celular, email, ciudad..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              showFilters || estadoFilter !== 'todos'
                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
            {estadoFilter !== 'todos' && (
              <span className="ml-1 px-2 py-0.5 bg-emerald-600 text-white text-xs rounded-full">
                1
              </span>
            )}
          </button>
          
          {/* Clear Filters */}
          {(searchTerm || estadoFilter !== 'todos') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setEstadoFilter('todos');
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Estado
                </label>
                <select
                  value={estadoFilter}
                  onChange={(e) => setEstadoFilter(e.target.value as 'todos' | 'activo' | 'inactivo')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todos">Todos</option>
                  <option value="activo">Activos</option>
                  <option value="inactivo">Inactivos</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabla de Clientes */}
      <ClientesTable
        clientes={currentClientes}
        onEdit={handleEditCliente}
        onDelete={handleDeleteCliente}
        onView={handleViewCliente}
        loading={loading}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(newItemsPerPage) => {
          setItemsPerPage(newItemsPerPage);
          setCurrentPage(1);
        }}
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
