import { useState, useEffect } from 'react';
import type { Category } from '../types';
import { subscribeToCategories } from '../../../services/categories.api';

export const useCategories = (activeOnly: boolean = false) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToCategories((fetchedCategories) => {
      setCategories(fetchedCategories);
      setLoading(false);
    }, activeOnly);

    return () => unsubscribe();
  }, [activeOnly]);

  return { categories, loading, error };
};
