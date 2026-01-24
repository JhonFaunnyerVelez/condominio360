import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import type { Category } from '../types';
import { useCategories } from '../hooks/useCategories';
import { CategoryTable } from '../components/CategoryTable';
import { CategoryFormModal } from '../components/CategoryFormModal';
import { deleteCategory } from '../../../services/categories.api';

export const CategoriesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { categories, loading } = useCategories();
  
  // Pagination calculations
  const totalItems = categories.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCategories = categories.slice(startIndex, endIndex);

  const handleNewCategory = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleDeleteCategory = async (category: Category) => {
    if (
      !window.confirm(
        `¿Estás seguro de que deseas eliminar la categoría "${category.name}"?`
      )
    ) {
      return;
    }

    setDeleteLoading(category.id);
    try {
      await deleteCategory(category.id);
    } catch (error) {
      alert('Error al eliminar la categoría');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const handleSuccess = () => {
    // Categories will update automatically via real-time subscription
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Categorías</h1>
            <p className="text-gray-600 mt-1">
              Gestiona las categorías de productos
            </p>
          </div>
          <button
            onClick={handleNewCategory}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nueva Categoría
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Cargando categorías...</span>
          </div>
        ) : (
          <CategoryTable
            categories={currentCategories}
            onEdit={handleEditCategory}
            onDelete={handleDeleteCategory}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(newItemsPerPage) => {
              setItemsPerPage(newItemsPerPage);
              setCurrentPage(1);
            }}
          />
        )}

        {deleteLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 flex items-center">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-3" />
              <span>Eliminando categoría...</span>
            </div>
          </div>
        )}

        <CategoryFormModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSuccess={handleSuccess}
          category={selectedCategory}
        />
      </div>
    </div>
  );
};
