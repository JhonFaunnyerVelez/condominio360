import { useState, useEffect } from 'react';
import { Plus, Loader2, ShoppingCart, Tag, Search } from 'lucide-react';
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
import { notifications } from '../../../services/notifications.service';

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
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Categories pagination state
  const [categoriesCurrentPage, setCategoriesCurrentPage] = useState(1);
  const [categoriesItemsPerPage, setCategoriesItemsPerPage] = useState(10);
  
  // Categories search state
  const [categoriesSearchTerm, setCategoriesSearchTerm] = useState('');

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

    setDeleteProductLoading(product.id);
    try {
      await deleteProduct(product.id);
      
      // Show success notification
      await notifications.showSuccess('¡Eliminado!', `El producto "${product.name}" ha sido eliminado`);
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      
      // Show error notification
      await notifications.showError('Error', 'Error al eliminar el producto');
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
    const confirmed = await notifications.showConfirm(
      '¿Eliminar Categoría?',
      `¿Estás seguro de que deseas eliminar la categoría "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    setDeleteCategoryLoading(category.id);
    try {
      await deleteCategory(category.id);
      await notifications.showSuccess('¡Eliminada!', `Categoría "${category.name}" eliminada correctamente`);
    } catch (error) {
      await notifications.showError('Error', 'Error al eliminar la categoría');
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
    // Success notifications are handled by the individual create/update operations
  };

  // Pagination logic for products
  const productStartIndex = (currentPage - 1) * itemsPerPage;
  const productEndIndex = productStartIndex + itemsPerPage;
  const currentProducts = products.slice(productStartIndex, productEndIndex);
  
  // Pagination logic for categories
  // Filter categories based on search term
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(categoriesSearchTerm.toLowerCase()) ||
    category.description?.toLowerCase().includes(categoriesSearchTerm.toLowerCase())
  );
  
  // Calculate pagination for filtered categories
  const filteredCategoriesStartIndex = (categoriesCurrentPage - 1) * categoriesItemsPerPage;
  const filteredCategoriesEndIndex = filteredCategoriesStartIndex + categoriesItemsPerPage;
  const currentCategories = filteredCategories.slice(filteredCategoriesStartIndex, filteredCategoriesEndIndex);

  // Reset categories page when search term changes
  useEffect(() => {
    setCategoriesCurrentPage(1);
  }, [categoriesSearchTerm]);

  return (
    <>
      <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-lg shadow-sm border ${
        activeTab === 'products' 
          ? 'bg-gradient-to-r from-blue-400 to-blue-500 dark:from-blue-600 dark:to-blue-700 border-blue-200 dark:border-blue-600'
          : 'bg-gradient-to-r from-purple-400 to-purple-500 dark:from-purple-600 dark:to-purple-700 border-purple-200 dark:border-purple-600'
      }`}>
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg bg-white/20 backdrop-blur-sm`}>
              {activeTab === 'products' ? (
                <ShoppingCart className="w-6 h-6 text-white" />
              ) : (
                <Tag className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {activeTab === 'products' ? 'Gestión de Productos' : 'Gestión de Categorías'}
              </h1>
              <p className={`text-sm mt-1 opacity-90`}>
                {activeTab === 'products' 
                  ? `Administra el catálogo de productos (${products.length} productos)`
                  : `Administra las categorías del catálogo (${categories.length} categorías)`
                }
              </p>
            </div>
          </div>
          {activeTab === 'products' && (
            <button
              onClick={handleNewProduct}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Nuevo Producto
            </button>
          )}
          {activeTab === 'categories' && (
            <button
              onClick={handleNewCategory}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Nueva Categoría
            </button>
          )}
        </div>
      </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="flex">
            <button
              onClick={() => setActiveTab('products')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
                activeTab === 'products'
                  ? 'text-white bg-blue-500 shadow-sm transform scale-[1.02]'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                <span>Productos</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                  activeTab === 'products'
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}>
                  {products.length}
                </span>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
                activeTab === 'categories'
                  ? 'text-white bg-purple-500 shadow-sm transform scale-[1.02]'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-purple-50 hover:text-purple-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Tag className="w-4 h-4" />
                <span>Categorías</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                  activeTab === 'categories'
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}>
                  {categories.length}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Products Tab Content */}
        {activeTab === 'products' && (
          <>
            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <ProductFiltersComponent
                filters={filters}
                categories={categories}
                onFiltersChange={setFilters}
              />
            </div>

            {/* Product Table with Pagination */}
            {productsLoading ? (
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
                totalItems={products.length}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(newItemsPerPage) => {
                  setItemsPerPage(newItemsPerPage);
                  setCurrentPage(1);
                }}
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
            {/* Search Bar */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar categorías por nombre o descripción..."
                  value={categoriesSearchTerm}
                  onChange={(e) => setCategoriesSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {categoriesLoading ? (
              <div className="flex items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-3 text-gray-600">Cargando categorías...</span>
              </div>
            ) : (
              <CategoryTable
                categories={currentCategories}
                onEdit={handleEditCategory}
                onDelete={handleDeleteCategory}
                totalItems={filteredCategories.length}
                itemsPerPage={categoriesItemsPerPage}
                currentPage={categoriesCurrentPage}
                onPageChange={setCategoriesCurrentPage}
                onItemsPerPageChange={(newItemsPerPage) => {
                  setCategoriesItemsPerPage(newItemsPerPage);
                  setCategoriesCurrentPage(1);
                }}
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
    </>
  );
};
