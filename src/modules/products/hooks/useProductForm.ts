import { useState } from 'react';
import type { ProductFormData } from '../types';
import { createProduct, updateProduct } from '../../../services/products.api';
import { notifications } from '../../../services/notifications.service';

export const useProductForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (formData: ProductFormData): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      const productId = await createProduct(formData);
      await notifications.showSuccess('¡Producto Creado!', `El producto "${formData.name}" ha sido creado exitosamente`);
      return productId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear el producto';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (
    productId: string,
    formData: ProductFormData,
    currentProduct: any
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    console.log('=== useProductForm.handleUpdate ===');
    console.log('productId:', productId);
    console.log('formData:', formData);
    console.log('currentProduct:', currentProduct);

    try {
      await updateProduct(productId, formData, currentProduct);
      console.log('Update successful!');
      await notifications.showSuccess('¡Producto Actualizado!', `El producto "${formData.name}" ha sido actualizado exitosamente`);
      return true;
    } catch (err) {
      console.error('Update error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar el producto';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { handleCreate, handleUpdate, loading, error };
};
