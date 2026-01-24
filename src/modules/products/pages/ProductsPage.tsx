import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import type { Product, ProductFilters } from '../types';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../../categories/hooks/useCategories';
import { ProductTable } from '../components/ProductTable';
import { ProductFiltersComponent } from '../components/ProductFilters';
import { ProductFormModal } from '../components/ProductFormModal';
import { deleteProduct } from '../../../services/products.api';
import { notifications } from '../../../services/notifications.service';

export const ProductsPage = () => {
  const [filters, setFilters] = useState<ProductFilters>({
    searchText: '',
    active: null,
    categoryIds: [],
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { products, loading } = useProducts(filters);
  const { categories } = useCategories();
  
  // Pagination calculations
  const totalItems = products.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = products.slice(startIndex, endIndex);

  const handleNewProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = await notifications.showConfirm(
      '¿Eliminar Producto?',
      `¿Estás seguro de eliminar el producto "${product.name}"? Esta acción eliminará el producto y todas sus imágenes asociadas. No se puede deshacer.`,
      {
        confirmButtonText: 'Sí, eliminar',
        confirmButtonColor: '#ef4444',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }

    setDeleteLoading(product.id);
    try {
      await deleteProduct(product.id);
      // Show success notification
      await notifications.showSuccess('¡Eliminado!', `El producto "${product.name}" ha sido eliminado`);
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      // Show error notification
      await notifications.showError('Error', 'Error al eliminar el producto');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleViewCatalog = (product: Product) => {
    // You can implement the catalog view logic here
    // For example, open a modal or navigate to a catalog page
    console.log('View catalog for product:', product.id);
    // You can add your catalog viewing logic here
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSuccess = () => {
    // Products will update automatically via real-time subscription
    // Success notification is handled in ProductFormModal
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Productos</h1>
            <p className="text-gray-600 mt-1">
              Gestiona el catálogo de productos
            </p>
          </div>
          <button
            onClick={handleNewProduct}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Producto
          </button>
        </div>

        <div className="mb-6">
          <ProductFiltersComponent
            filters={filters}
            categories={categories}
            onFiltersChange={setFilters}
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Cargando productos...</span>
          </div>
        ) : (
          <ProductTable
            products={currentProducts}
            categories={categories}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
            onViewCatalog={handleViewCatalog}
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
              <span>Eliminando producto...</span>
            </div>
          </div>
        )}

        <ProductFormModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSuccess={handleSuccess}
          product={selectedProduct}
          categories={categories}
        />
      </div>
    </div>
  );
};
