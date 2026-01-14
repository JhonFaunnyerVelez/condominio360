import { useState } from 'react';
import { Plus, Loader2, ShoppingCart, Tag } from 'lucide-react';
import type { Product, ProductFilters } from '../types';
import type { Category } from '../../categories/types';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../../categories/hooks/useCategories';
import { ProductTable } from '../components/ProductTable';
import { ProductFiltersComponent } from '../components/ProductFilters';
import { ProductFormModal } from '../components/ProductFormModal';
import { ImageCatalogModal } from '../components/ImageCatalogModal';
import { CategoryTable } from '../../categories/components/CategoryTable';
import { CategoryFormModal } from '../../categories/components/CategoryFormModal';
import { deleteProduct } from '../../../services/products.api';
import { deleteCategory } from '../../../services/categories.api';
import Swal from 'sweetalert2';

type TabType = 'products' | 'categories';

export const ProductsManagementPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('products');
  
  // Products state
  const [filters, setFilters] = useState<ProductFilters>({
    searchText: '',
    active: null,
    categoryIds: [],
  });
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteProductLoading, setDeleteProductLoading] = useState<string | null>(null);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [catalogProduct, setCatalogProduct] = useState<Product | null>(null);

  // Categories state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [deleteCategoryLoading, setDeleteCategoryLoading] = useState<string | null>(null);

  // Data hooks
  const { products, loading: productsLoading } = useProducts(filters);
  const { categories, loading: categoriesLoading } = useCategories();

  // Product handlers
  const handleNewProduct = () => {
    setSelectedProduct(null);
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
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

    setDeleteProductLoading(product.id);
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
      setDeleteProductLoading(null);
    }
  };

  const handleProductModalClose = () => {
    setIsProductModalOpen(false);
    setSelectedProduct(null);
  };

  const handleViewCatalog = (product: Product) => {
    setCatalogProduct(product);
    setIsCatalogModalOpen(true);
  };

  const handleCatalogModalClose = () => {
    setIsCatalogModalOpen(false);
    setCatalogProduct(null);
  };

  // Category handlers
  const handleNewCategory = () => {
    setSelectedCategory(null);
    setIsCategoryModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (category: Category) => {
    if (
      !window.confirm(
        `¿Estás seguro de que deseas eliminar la categoría "${category.name}"?`
      )
    ) {
      return;
    }

    setDeleteCategoryLoading(category.id);
    try {
      await deleteCategory(category.id);
    } catch (error) {
      alert('Error al eliminar la categoría');
    } finally {
      setDeleteCategoryLoading(null);
    }
  };

  const handleCategoryModalClose = () => {
    setIsCategoryModalOpen(false);
    setSelectedCategory(null);
  };

  const handleSuccess = () => {
    // Data updates automatically via real-time subscriptions
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Gestión de Productos
          </h1>
          <p className="text-gray-600 mt-1">
            Administra el catálogo de productos y sus categorías
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200 bg-white rounded-t-lg">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('products')}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                  ${
                    activeTab === 'products'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <ShoppingCart className="h-5 w-5" />
                Productos
                <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  {products.length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab('categories')}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                  ${
                    activeTab === 'categories'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Tag className="h-5 w-5" />
                Categorías
                <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  {categories.length}
                </span>
              </button>
            </nav>
          </div>
        </div>

        {/* Products Tab Content */}
        {activeTab === 'products' && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex-1">
                <ProductFiltersComponent
                  filters={filters}
                  categories={categories}
                  onFiltersChange={setFilters}
                />
              </div>
              <button
                onClick={handleNewProduct}
                className="ml-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 whitespace-nowrap"
              >
                <Plus className="h-5 w-5 mr-2" />
                Nuevo Producto
              </button>
            </div>

            {productsLoading ? (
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

            {deleteProductLoading && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex items-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-3" />
                  <span>Eliminando producto...</span>
                </div>
              </div>
            )}

            <ProductFormModal
              isOpen={isProductModalOpen}
              onClose={handleProductModalClose}
              onSuccess={handleSuccess}
              product={selectedProduct}
              categories={categories}
            />

            <ImageCatalogModal
              product={catalogProduct}
              isOpen={isCatalogModalOpen}
              onClose={handleCatalogModalClose}
            />
          </>
        )}

        {/* Categories Tab Content */}
        {activeTab === 'categories' && (
          <>
            <div className="mb-6 flex items-center justify-end">
              <button
                onClick={handleNewCategory}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Plus className="h-5 w-5 mr-2" />
                Nueva Categoría
              </button>
            </div>

            {categoriesLoading ? (
              <div className="flex items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-3 text-gray-600">Cargando categorías...</span>
              </div>
            ) : (
              <CategoryTable
                categories={categories}
                onEdit={handleEditCategory}
                onDelete={handleDeleteCategory}
              />
            )}

            {deleteCategoryLoading && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex items-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-3" />
                  <span>Eliminando categoría...</span>
                </div>
              </div>
            )}

            <CategoryFormModal
              isOpen={isCategoryModalOpen}
              onClose={handleCategoryModalClose}
              onSuccess={handleSuccess}
              category={selectedCategory}
            />
          </>
        )}
      </div>
    </div>
  );
};
