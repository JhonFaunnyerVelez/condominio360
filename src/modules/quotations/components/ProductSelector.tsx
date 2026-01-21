import { useState, useEffect } from 'react';
import { Search, X, Package, Tag } from 'lucide-react';
import type { Product } from '../../products/types';
import type { Category } from '../../categories/types';
import { getProducts } from '../../../services/products.api';
import { getCategories } from '../../../services/categories.api';

interface ProductSelectorProps {
  onProductSelect: (product: Product) => void;
  selectedProductIds?: string[];
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export default function ProductSelector({ onProductSelect, selectedProductIds = [] }: ProductSelectorProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Load products and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(productsData.filter(p => p.active));
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter products
  useEffect(() => {
    let filtered = products;

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search) ||
        product.searchKeywords?.some(keyword => keyword.toLowerCase().includes(search))
      );
    }

    // Filter by categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(product =>
        product.categoryIds.some(catId => selectedCategories.includes(catId))
      );
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategories]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategories([]);
  };

  const hasFilters = searchTerm || selectedCategories.length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filters */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => toggleCategory(category.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategories.includes(category.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {category.name}
                </div>
              </button>
            ))}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <X className="w-3.5 h-3.5" />
                  Limpiar filtros
                </div>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 max-h-[500px] overflow-y-auto p-1">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500 dark:text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No se encontraron productos</p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-2 text-blue-600 dark:text-blue-400 hover:underline text-sm"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          filteredProducts.map((product) => {
            const isSelected = selectedProductIds.includes(product.id);
            const primaryImage = product.images.find(img => img.isPrimary) || product.images[0];

            return (
              <button
                key={product.id}
                onClick={() => onProductSelect(product)}
                disabled={isSelected}
                className={`text-left p-2 rounded-lg border-2 transition-all ${
                  isSelected
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 opacity-60 cursor-not-allowed'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-500 hover:shadow-md bg-white dark:bg-gray-800'
                }`}
              >
                {/* Product Image */}
                {primaryImage && (
                  <div className="mb-2 aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <img
                      src={primaryImage.url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Product Info */}
                <div className="space-y-1">
                  <h3 className="font-semibold text-xs text-gray-900 dark:text-white line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                      {formatCurrency(product.price)}
                    </span>
                    {isSelected && (
                      <span className="text-xs font-medium text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded text-center">
                        ✓ Agregado
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Results Count */}
      {filteredProducts.length > 0 && (
        <div className="text-sm text-gray-600 dark:text-gray-400 text-center">
          Mostrando {filteredProducts.length} de {products.length} productos
        </div>
      )}
    </div>
  );
}
