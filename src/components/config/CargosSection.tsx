// src/components/config/CargosSection.tsx
import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Power, PowerOff, Briefcase } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import CargoModal from './CargoModal';
import type { Cargo, CreateCargoInput, UpdateCargoInput } from '../../types/cargo';
import {
  getCargos,
  createCargo,
  updateCargo,
  deleteCargo,
  activateCargo,
  deactivateCargo,
} from '../../services/cargosService';
import { notifications } from '../../services/notifications.service';

export default function CargosSection() {
  const { user } = useAuth();
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [filteredCargos, setFilteredCargos] = useState<Cargo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState<Cargo | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  useEffect(() => {
    loadCargos();
  }, []);

  useEffect(() => {
    filterCargos();
  }, [searchTerm, cargos]);

  const loadCargos = async () => {
    try {
      setLoading(true);
      const data = await getCargos('cosolar');
      setCargos(data);
    } catch (error) {
      console.error('Error al cargar cargos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCargos = () => {
    if (!searchTerm.trim()) {
      setFilteredCargos(cargos);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = cargos.filter(
      (cargo) =>
        cargo.nombre.toLowerCase().includes(term) ||
        cargo.descripcion.toLowerCase().includes(term) ||
        cargo.departamento?.toLowerCase().includes(term)
    );
    setFilteredCargos(filtered);
  };

  const handleCreateCargo = () => {
    setSelectedCargo(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEditCargo = (cargo: Cargo) => {
    setSelectedCargo(cargo);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleSaveCargo = async (data: CreateCargoInput | UpdateCargoInput) => {
    try {
      if (modalMode === 'create') {
        await createCargo(
          data as CreateCargoInput,
          'cosolar',
          user?.uid || 'system'
        );
        await notifications.showSuccess('¡Cargo Creado!', `El cargo "${data.nombre}" ha sido creado exitosamente`);
      } else if (selectedCargo) {
        await updateCargo(
          selectedCargo.id,
          data as UpdateCargoInput,
          user?.uid || 'system'
        );
        await notifications.showSuccess('¡Cargo Actualizado!', `El cargo "${data.nombre}" ha sido actualizado exitosamente`);
      }
      await loadCargos();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error al guardar cargo:', error);
      throw error;
    }
  };

  const handleDeleteCargo = async (cargo: Cargo) => {
    if (!confirm(`¿Estás seguro de eliminar el cargo "${cargo.nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await deleteCargo(cargo.id);
      await loadCargos();
    } catch (error) {
      console.error('Error al eliminar cargo:', error);
      alert('Error al eliminar cargo');
    }
  };

  const handleToggleStatus = async (cargo: Cargo) => {
    try {
      if (cargo.status === 'active') {
        await deactivateCargo(cargo.id, user?.uid || 'system');
      } else {
        await activateCargo(cargo.id, user?.uid || 'system');
      }
      await loadCargos();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar estado del cargo');
    }
  };

  const stats = {
    total: cargos.length,
    active: cargos.filter((c) => c.status === 'active').length,
    inactive: cargos.filter((c) => c.status === 'inactive').length,
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      inactive: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    };
    
    const labels = {
      active: 'Activo',
      inactive: 'Inactivo',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Cargos
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Gestiona los cargos disponibles en tu organización
          </p>
        </div>
        <button
          onClick={handleCreateCargo}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nuevo Cargo
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Cargos</div>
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
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nombre, descripción o departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      {filteredCargos.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">No hay cargos registrados</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cargo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Departamento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Nivel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredCargos.map((cargo) => (
                <tr key={cargo.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {cargo.nombre}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {cargo.descripcion}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {cargo.departamento || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {cargo.nivel ? cargo.nivel.charAt(0).toUpperCase() + cargo.nivel.slice(1) : '-'}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(cargo.status)}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEditCargo(cargo)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(cargo)}
                        className={`p-2 rounded-lg transition-colors ${
                          cargo.status === 'active'
                            ? 'text-yellow-600 hover:bg-yellow-50 dark:text-yellow-400 dark:hover:bg-yellow-900/20'
                            : 'text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20'
                        }`}
                        title={cargo.status === 'active' ? 'Desactivar' : 'Activar'}
                      >
                        {cargo.status === 'active' ? (
                          <PowerOff className="w-4 h-4" />
                        ) : (
                          <Power className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteCargo(cargo)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <CargoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCargo}
        cargo={selectedCargo}
        mode={modalMode}
      />
    </div>
  );
}
