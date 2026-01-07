import { useState, useEffect } from 'react';
import type { Product, ProductFilters } from '../types';
import { subscribeToProducts } from '../../../services/products.api';

export const useProducts = (filters?: ProductFilters) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToProducts(
      (fetchedProducts) => {
        let filtered = fetchedProducts;

        if (filters?.searchText) {
          const searchLower = filters.searchText.toLowerCase();
          filtered = filtered.filter(
            (product) =>
              product.name.toLowerCase().includes(searchLower) ||
              product.description.toLowerCase().includes(searchLower) ||
              product.searchKeywords?.some((keyword) =>
                keyword.includes(searchLower)
              )
          );
        }

        setProducts(filtered);
        setLoading(false);
      },
      {
        active: filters?.active,
        categoryIds: filters?.categoryIds,
      }
    );

    return () => unsubscribe();
  }, [filters?.searchText, filters?.active, filters?.categoryIds]);

  return { products, loading, error };
};
