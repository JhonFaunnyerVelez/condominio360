import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import type { Product, ProductFilters } from '../types';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../../categories/hooks/useCategories';
import { ProductTable } from '../components/ProductTable';
import { ProductFiltersComponent } from '../components/ProductFilters';
import { ProductFormModal } from '../components/ProductFormModal';
import { deleteProduct } from '../../../services/products.api';
import Swal from 'sweetalert2';

export const ProductsPage = () => {
  const [filters, setFilters] = useState<ProductFilters>({
    searchText: '',
    active: null,
    categoryIds: [],
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  const { products, loading } = useProducts(filters);
  const { categories } = useCategories();

  const handleNewProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (product: Product) => {
    const result = await Swal.fire({
      title: '¿Eliminar Producto?',
      html: `¿Estás seguro de eliminar el producto "<strong>${product.name}</strong>"?<br><br><small>Esta acción eliminará el producto y todas sus imágenes asociadas. No se puede deshacer.</small>`,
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

    setDeleteLoading(product.id);
    try {
      await deleteProduct(product.id);
      // Show success notification
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado!',
        text: `El producto "${product.name}" ha sido eliminado`,
        timer: 2000,
        showConfirmButton: false,
        position: 'top-end',
        toast: true,
      });
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      // Show error notification
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al eliminar el producto',
        confirmButtonColor: '#ef4444',
      });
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
            products={products}
            categories={categories}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
            onViewCatalog={handleViewCatalog}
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
