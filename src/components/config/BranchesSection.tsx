// src/components/config/BranchesSection.tsx
import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import BranchesTable from './BranchesTable';
import BranchModal from './BranchModal';
import type { Branch, CreateBranchInput, UpdateBranchInput } from '../../types/branch';
import {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  activateBranch,
  deactivateBranch,
} from '../../services/branchesService';
import { notifications } from '../../services/notifications.service';

export default function BranchesSection() {
  const { user } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  useEffect(() => {
    loadBranches();
  }, []);

  useEffect(() => {
    filterBranches();
  }, [searchTerm, branches]);

  const loadBranches = async () => {
    try {
      setLoading(true);
      const data = await getBranches('condominio360');
      setBranches(data);
    } catch (error) {
      console.error('Error al cargar sucursales:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBranches = () => {
    if (!searchTerm.trim()) {
      setFilteredBranches(branches);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = branches.filter(
      (branch) =>
        branch.name.toLowerCase().includes(term) ||
        branch.code.toLowerCase().includes(term) ||
        branch.city.toLowerCase().includes(term) ||
        branch.department.toLowerCase().includes(term)
    );
    setFilteredBranches(filtered);
  };

  const handleCreateBranch = () => {
    setSelectedBranch(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEditBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleSaveBranch = async (data: CreateBranchInput | UpdateBranchInput) => {
    try {
      if (modalMode === 'create') {
        await createBranch(
          data as CreateBranchInput,
          'condominio360',
          user?.uid || 'system'
        );
        await notifications.showSuccess('¡Sucursal Creada!', `La sucursal "${data.name}" ha sido creada exitosamente`);
      } else if (selectedBranch) {
        await updateBranch(
          selectedBranch.id,
          data as UpdateBranchInput,
          user?.uid || 'system'
        );
        await notifications.showSuccess('¡Sucursal Actualizada!', `La sucursal "${data.name}" ha sido actualizada exitosamente`);
      }
      await loadBranches();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error al guardar sucursal:', error);
      throw error;
    }
  };

  const handleDeleteBranch = async (branch: Branch) => {
    if (!confirm(`¿Estás seguro de eliminar la sucursal "${branch.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await deleteBranch(branch.id, user?.uid);
      await loadBranches();
    } catch (error) {
      console.error('Error al eliminar sucursal:', error);
      alert('Error al eliminar sucursal');
    }
  };

  const handleToggleStatus = async (branch: Branch) => {
    try {
      if (branch.status === 'active') {
        await deactivateBranch(branch.id, user?.uid || 'system');
      } else {
        await activateBranch(branch.id, user?.uid || 'system');
      }
      await loadBranches();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar estado de la sucursal');
    }
  };

  const stats = {
    total: branches.length,
    active: branches.filter((b) => b.status === 'active').length,
    inactive: branches.filter((b) => b.status === 'inactive').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Sucursales
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Gestiona las sucursales de tu organización
          </p>
        </div>
        <button
          onClick={handleCreateBranch}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nueva Sucursal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Sucursales</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {stats.total}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Activas</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
            {stats.active}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Inactivas</div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {stats.inactive}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nombre, código, ciudad o departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <BranchesTable
        branches={filteredBranches}
        onEdit={handleEditBranch}
        onDelete={handleDeleteBranch}
        onToggleStatus={handleToggleStatus}
        loading={loading}
      />

      {/* Modal */}
      <BranchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBranch}
        branch={selectedBranch}
        mode={modalMode}
      />
    </div>
  );
}
