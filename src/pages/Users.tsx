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
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers('cosolar');
      setUsers(data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setLoading(false);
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
          'cosolar',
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <UsersIcon className="w-8 h-8" />
            Gestión de Usuarios
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Administra los usuarios del sistema
          </p>
        </div>
        <button
          onClick={handleCreateUser}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          Nuevo Usuario
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Usuarios</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {stats.total}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Activos</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
            {stats.active}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Inactivos</div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {stats.inactive}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Pendientes</div>
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">
            {stats.pending}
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
        users={filteredUsers}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
        onToggleStatus={handleToggleStatus}
        loading={loading}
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
