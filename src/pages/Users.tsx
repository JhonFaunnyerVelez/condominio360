// src/pages/Users.tsx
import { useState, useEffect } from 'react';
import { UserPlus, Search, Users as UsersIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import UsersTable from '../components/users/UsersTable';
import UserModal from '../components/users/UserModal';
import type { User, CreateUserInput, UpdateUserInput } from '../types/user';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
} from '../services/usersService';
import { notifications } from '../services/notifications.service';

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const loadUsers = async () => {
    try {
      const data = await getUsers('condominio360');
      setUsers(data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    }
  };

  const filterUsers = () => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.displayName.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.position?.toLowerCase().includes(term) ||
        user.branch?.toLowerCase().includes(term)
    );
    setFilteredUsers(filtered);
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleSaveUser = async (data: CreateUserInput | UpdateUserInput, photoFile?: File | null, removePhoto?: boolean) => {
    try {
      if (modalMode === 'create') {
        const createData = data as CreateUserInput;
        await createUser(
          createData,
          'condominio360',
          currentUser?.uid || 'system',
          photoFile
        );
        await notifications.showSuccess('¡Usuario Creado!', `El usuario "${createData.firstName} ${createData.lastName}" ha sido creado exitosamente`);
      } else if (selectedUser) {
        const updateData = data as UpdateUserInput;
        await updateUser(
          selectedUser.id,
          updateData,
          currentUser?.uid || 'system',
          photoFile,
          removePhoto
        );
        await notifications.showSuccess('¡Usuario Actualizado!', `El usuario "${updateData.displayName || selectedUser.displayName}" ha sido actualizado exitosamente`);
      }
      await loadUsers();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error al guardar usuario:', error);
      throw error;
    }
  };

  const handleDeleteUser = async (user: User) => {
    const confirmed = await notifications.showDeleteConfirmation(
      'Usuario',
      user.displayName || user.email
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteUser(user.id, currentUser?.uid);
      await loadUsers();

      // Show success notification
      await notifications.showSuccess('¡Eliminado!', `El usuario "${user.displayName || user.email}" ha sido eliminado`);
    } catch (error) {
      console.error('Error al eliminar usuario:', error);

      // Show error notification
      await notifications.showError('Error', 'Error al eliminar el usuario');
    }
  };

  const handleToggleStatus = async (user: User) => {
    const isDeactivating = user.status === 'active';
    
    const confirmed = await notifications.showConfirm(
      isDeactivating ? '¿Desactivar Usuario?' : '¿Activar Usuario?',
      isDeactivating 
        ? `¿Estás seguro de desactivar al usuario "${user.displayName || user.email}"?<br><br><small>El usuario no podrá acceder al sistema pero sus datos serán conservados. Podrá ser reactivado posteriormente.</small>`
        : `¿Estás seguro de activar al usuario "${user.displayName || user.email}"?<br><br><small>El usuario podrá acceder al sistema con sus credenciales actuales.</small>`,
      {
        confirmButtonText: isDeactivating ? 'Sí, desactivar' : 'Sí, activar',
        confirmButtonColor: isDeactivating ? '#f59e0b' : '#10b981',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }

    try {
      if (isDeactivating) {
        await deactivateUser(user.id, currentUser?.uid || 'system');
        
        // Show success notification for deactivation
        await notifications.showWarning('¡Desactivado!', `El usuario "${user.displayName || user.email}" ha sido desactivado`);
      } else {
        await activateUser(user.id, currentUser?.uid || 'system');
        
        // Show success notification for activation
        await notifications.showSuccess('¡Activado!', `El usuario "${user.displayName || user.email}" ha sido activado`);
      }
      
      await loadUsers();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      
      // Show error notification
      await notifications.showError('Error', 'Error al cambiar el estado del usuario');
    }
  };

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === 'active').length,
    inactive: users.filter((u) => u.status === 'inactive').length,
    pending: users.filter((u) => u.status === 'pending').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-indigo-100 to-indigo-600 dark:from-gray-900 dark:via-indigo-900 dark:to-indigo-950 rounded-lg shadow-sm border border-indigo-300 dark:border-indigo-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <UsersIcon className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Gestión de Usuarios
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Administra los usuarios del sistema
              </p>
            </div>
          </div>
          <button
            onClick={handleCreateUser}
            className="group flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-sm text-gray-800 rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 border border-white/30 text-sm relative overflow-hidden hover:bg-gradient-to-r hover:from-indigo-50 hover:to-indigo-100 hover:border-indigo-300"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 group-hover:via-indigo-30/40"></span>
            <UserPlus className="w-4 h-4 transition-all duration-300 group-hover:rotate-90 group-hover:text-indigo-600" />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-indigo-700">Nuevo Usuario</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Usuarios</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.total}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.total > 0 ? `100% del total` : 'Sin usuarios'}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <UsersIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Activos</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{stats.active}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.total > 0 ? `${Math.round((stats.active / stats.total) * 100)}% del total` : '0%'}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Inactivos</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{stats.inactive}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.total > 0 ? `${Math.round((stats.inactive / stats.total) * 100)}% del total` : '0%'}
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pendientes</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">{stats.pending}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.total > 0 ? `${Math.round((stats.pending / stats.total) * 100)}% del total` : '0%'}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <div className="w-6 h-6 bg-yellow-600 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nombre, email, cargo o sucursal..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <UsersTable
        users={currentUsers}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
        onToggleStatus={handleToggleStatus}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={goToPage}
        itemsPerPage={itemsPerPage}
        startIndex={startIndex}
        endIndex={endIndex}
        totalItems={filteredUsers.length}
      />

      {/* Modal de Usuario */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveUser}
        user={selectedUser}
        mode={modalMode}
      />
    </div>
  );
}
