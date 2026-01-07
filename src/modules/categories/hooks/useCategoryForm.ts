import { useState } from 'react';
import type { CategoryFormData } from '../types';
import { createCategory, updateCategory } from '../../../services/categories.api';

export const useCategoryForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (formData: CategoryFormData): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      const categoryId = await createCategory(formData);
      return categoryId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear la categoría';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (
    categoryId: string,
    formData: CategoryFormData
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      await updateCategory(categoryId, formData);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar la categoría';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { handleCreate, handleUpdate, loading, error };
};
