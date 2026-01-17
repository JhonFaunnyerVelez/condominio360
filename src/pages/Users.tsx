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
import Swal from 'sweetalert2';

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
        await createUser(
          data as CreateUserInput,
          'cosolar',
          currentUser?.uid || 'system',
          photoFile
        );
      } else if (selectedUser) {
        await updateUser(
          selectedUser.id,
          data as UpdateUserInput,
          currentUser?.uid || 'system',
          photoFile,
          removePhoto
        );
      }
      await loadUsers();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error al guardar usuario:', error);
      throw error;
    }
  };

  const handleDeleteUser = async (user: User) => {
    const result = await Swal.fire({
      title: '¿Eliminar Usuario?',
      html: `¿Estás seguro de eliminar al usuario "<strong>${user.displayName || user.email}</strong>"?<br><br><small>Esta acción no se puede deshacer y eliminará permanentemente el usuario del sistema.</small>`,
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
      await deleteUser(user.id);
      await loadUsers();

      // Show success notification
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado!',
        text: `El usuario "${user.displayName || user.email}" ha sido eliminado`,
        timer: 2000,
        showConfirmButton: false,
        position: 'top-end',
        toast: true,
      });
    } catch (error) {
      console.error('Error al eliminar usuario:', error);

      // Show error notification
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al eliminar el usuario',
        confirmButtonColor: '#ef4444',
      });
    }
  };

  const handleToggleStatus = async (user: User) => {
    const isDeactivating = user.status === 'active';
    
    const result = await Swal.fire({
      title: isDeactivating ? '¿Desactivar Usuario?' : '¿Activar Usuario?',
      html: isDeactivating 
        ? `¿Estás seguro de desactivar al usuario "<strong>${user.displayName || user.email}</strong>"?<br><br><small>El usuario no podrá acceder al sistema pero sus datos serán conservados. Podrá ser reactivado posteriormente.</small>`
        : `¿Estás seguro de activar al usuario "<strong>${user.displayName || user.email}</strong>"?<br><br><small>El usuario podrá acceder al sistema con sus credenciales actuales.</small>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: isDeactivating ? '#f59e0b' : '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: isDeactivating ? 'Sí, desactivar' : 'Sí, activar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      if (isDeactivating) {
        await deactivateUser(user.id, currentUser?.uid || 'system');
        
        // Show success notification for deactivation
        await Swal.fire({
          icon: 'warning',
          title: '¡Desactivado!',
          text: `El usuario "${user.displayName || user.email}" ha sido desactivado`,
          timer: 2000,
          showConfirmButton: false,
          position: 'top-end',
          toast: true,
        });
      } else {
        await activateUser(user.id, currentUser?.uid || 'system');
        
        // Show success notification for activation
        await Swal.fire({
          icon: 'success',
          title: '¡Activado!',
          text: `El usuario "${user.displayName || user.email}" ha sido activado`,
          timer: 2000,
          showConfirmButton: false,
          position: 'top-end',
          toast: true,
        });
      }
      
      await loadUsers();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      
      // Show error notification
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cambiar el estado del usuario',
        confirmButtonColor: '#ef4444',
      });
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
