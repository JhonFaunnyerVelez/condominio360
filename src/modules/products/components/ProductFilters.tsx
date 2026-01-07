import { Search } from 'lucide-react';
import type { ProductFilters } from '../types';
import type { Category } from '../../categories/types';

interface ProductFiltersProps {
  filters: ProductFilters;
  categories: Category[];
  onFiltersChange: (filters: ProductFilters) => void;
}

export const ProductFiltersComponent = ({
  filters,
  categories,
  onFiltersChange,
}: ProductFiltersProps) => {
  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, searchText: value });
  };

  const handleActiveChange = (value: string) => {
    const active = value === '' ? null : value === 'true';
    onFiltersChange({ ...filters, active });
  };

  const handleCategoryChange = (categoryId: string) => {
    const newCategoryIds = filters.categoryIds.includes(categoryId)
      ? filters.categoryIds.filter((id) => id !== categoryId)
      : [...filters.categoryIds, categoryId];
    onFiltersChange({ ...filters, categoryIds: newCategoryIds });
  };

  const clearFilters = () => {
    onFiltersChange({
      searchText: '',
      active: null,
      categoryIds: [],
    });
  };

  const hasActiveFilters =
    filters.searchText ||
    filters.active !== null ||
    filters.categoryIds.length > 0;

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={filters.searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="min-w-[150px]">
          <select
            value={filters.active === null ? '' : String(filters.active)}
            onChange={(e) => handleActiveChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {categories.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categorías
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filters.categoryIds.includes(category.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={
                  filters.categoryIds.includes(category.id) && category.color
                    ? { backgroundColor: category.color }
                    : {}
                }
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
