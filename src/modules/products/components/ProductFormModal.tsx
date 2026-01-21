import { useState, useEffect } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import type { Product, ProductFormData } from '../types';
import type { Category } from '../../categories/types';
import { useProductForm } from '../hooks/useProductForm';
import { notifications } from '../../../services/notifications.service';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null;
  categories: Category[];
}

export const ProductFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  product,
  categories,
}: ProductFormModalProps) => {
  const { handleCreate, handleUpdate, loading, error } = useProductForm();
  
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    price: 0,
    active: true,
    categoryIds: [],
    imageFiles: [],
    deletedImagePaths: [],
    technicalSheetFile: undefined,
    deleteTechnicalSheet: false,
    searchKeywords: [],
  });
  
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<Array<{url: string; path: string}>>([]);
  const [technicalSheetPreview, setTechnicalSheetPreview] = useState<string>('');
  const [existingTechnicalSheet, setExistingTechnicalSheet] = useState<{url: string; path: string} | null>(null);

  useEffect(() => {
    if (product) {
      const productImages = product.images || [];
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        active: product.active,
        categoryIds: product.categoryIds,
        imageFiles: [],
        deletedImagePaths: [],
        technicalSheetFile: undefined,
        deleteTechnicalSheet: false,
        searchKeywords: product.searchKeywords || [],
      });
      setImagePreviews(productImages.map(img => img.url));
      setExistingImages(productImages.map(img => ({ url: img.url, path: img.path })));
      
      // Handle existing technical sheet
      if (product.technicalSheet) {
        setExistingTechnicalSheet(product.technicalSheet);
        setTechnicalSheetPreview(product.technicalSheet.url);
      } else {
        setExistingTechnicalSheet(null);
        setTechnicalSheetPreview('');
      }
    } else {
      setFormData({
        name: '',
        description: '',
        price: 0,
        active: true,
        categoryIds: [],
        imageFiles: [],
        deletedImagePaths: [],
        technicalSheetFile: undefined,
        deleteTechnicalSheet: false,
        searchKeywords: [],
      });
      setImagePreviews([]);
      setExistingImages([]);
      setExistingTechnicalSheet(null);
      setTechnicalSheetPreview('');
    }
  }, [product, isOpen]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // Validate file size (max 20MB per file)
      const oversizedFiles = files.filter(file => file.size > 20 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        await notifications.showError('Error', `Las siguientes imágenes superan el límite de 20MB: ${oversizedFiles.map(f => f.name).join(', ')}`);
        return;
      }
      
      const newImageFiles = [...(formData.imageFiles || []), ...files];
      setFormData({ ...formData, imageFiles: newImageFiles });
      
      // Read all files and collect previews
      const previewPromises = files.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(file);
        });
      });
      
      // Update previews all at once to avoid race conditions
      Promise.all(previewPromises).then(previews => {
        setImagePreviews([...imagePreviews, ...previews]);
      });
    }
    
    // Reset input to allow selecting the same files again if needed
    e.target.value = '';
  };

  const handleTechnicalSheetChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 20MB)
      if (file.size > 20 * 1024 * 1024) {
        await notifications.showError('Error', 'La ficha técnica no debe superar los 20MB');
        return;
      }
      
      setFormData({ ...formData, technicalSheetFile: file, deleteTechnicalSheet: false });
      
      // Read file for preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setTechnicalSheetPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveTechnicalSheet = () => {
    setFormData({ ...formData, technicalSheetFile: undefined, deleteTechnicalSheet: true });
    setTechnicalSheetPreview('');
    setExistingTechnicalSheet(null);
  };

  const handleRemoveImage = async (index: number) => {
    const confirmed = await notifications.showConfirm(
      '¿Eliminar Imagen?',
      '¿Estás seguro de que deseas eliminar esta imagen?',
      {
        confirmButtonText: 'Sí, eliminar',
        confirmButtonColor: '#ef4444',
        reverseButtons: true,
      }
    );

    if (!confirmed) {
      return;
    }
    
    const existingImagesCount = existingImages.length;
    
    // If it's an existing image from the product
    if (index < existingImagesCount) {
      const imageToDelete = existingImages[index];
      const newDeletedPaths = [...(formData.deletedImagePaths || []), imageToDelete.path];
      setFormData({ ...formData, deletedImagePaths: newDeletedPaths });
      
      // Remove from existing images tracking
      const newExistingImages = [...existingImages];
      newExistingImages.splice(index, 1);
      setExistingImages(newExistingImages);
    } else {
      // If it's a new image (not from existing product)
      const newImageFiles = [...(formData.imageFiles || [])];
      newImageFiles.splice(index - existingImagesCount, 1);
      setFormData({ ...formData, imageFiles: newImageFiles });
    }
    
    // Remove from previews
    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);
  };

  const handleCategoryToggle = (categoryId: string) => {
    const newCategoryIds = formData.categoryIds.includes(categoryId)
      ? formData.categoryIds.filter((id) => id !== categoryId)
      : [...formData.categoryIds, categoryId];
    setFormData({ ...formData, categoryIds: newCategoryIds });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('=== SUBMIT DEBUG ===');
    console.log('Product:', product);
    console.log('Product ID:', product?.id);
    console.log('Form Data:', formData);

    if (product) {
      if (!product.id) {
        console.error('ERROR: Product ID is undefined!');
        alert('Error: El producto no tiene un ID válido. Por favor recarga la página.');
        return;
      }
      
      console.log('Calling handleUpdate with:', {
        productId: product.id,
        formData,
        product
      });
      
      const success = await handleUpdate(product.id, formData, product);
      if (success) {
        onSuccess();
        onClose();
      }
    } else {
      const productId = await handleCreate(formData);
      if (productId) {
        onSuccess();
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {product ? 'Editar Producto' : 'Nuevo Producto'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Precio (COP) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Imágenes {imagePreviews.length > 0 && `(${imagePreviews.length})`}
                  </label>
                  
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-4 gap-3 mb-3">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="h-24 w-24 object-cover rounded-lg border border-gray-300"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          {index === 0 && (
                            <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-xs px-2 py-0.5 rounded">
                              Principal
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <label className="cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors">
                      <Upload className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="mt-2 text-sm text-gray-600">
                        {imagePreviews.length > 0 ? 'Agregar más imágenes' : 'Subir imágenes'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG hasta 5MB (múltiples archivos)
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ficha Técnica
                  </label>
                  
                  {(technicalSheetPreview || existingTechnicalSheet) && (
                    <div className="mb-3">
                      <div className="relative inline-block">
                        <img
                          src={technicalSheetPreview || existingTechnicalSheet?.url}
                          alt="Ficha técnica"
                          className="h-32 w-auto max-w-xs object-contain rounded-lg border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveTechnicalSheet}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          title="Eliminar ficha técnica"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <label className="cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors">
                      <Upload className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="mt-2 text-sm text-gray-600">
                        {technicalSheetPreview || existingTechnicalSheet ? 'Reemplazar ficha técnica' : 'Subir ficha técnica'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG hasta 5MB (1 archivo)
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleTechnicalSheetChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categorías
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.filter(cat => cat.active).map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleCategoryToggle(category.id)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          formData.categoryIds.includes(category.id)
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        style={
                          formData.categoryIds.includes(category.id) &&
                          category.color
                            ? { backgroundColor: category.color }
                            : {}
                        }
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                  {categories.filter(cat => cat.active).length === 0 && (
                    <p className="text-sm text-gray-500">
                      No hay categorías activas disponibles
                    </p>
                  )}
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="active"
                    checked={formData.active}
                    onChange={(e) =>
                      setFormData({ ...formData, active: e.target.checked })
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="active"
                    className="ml-2 block text-sm text-gray-700"
                  >
                    Producto activo
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Guardando...
                  </>
                ) : product ? (
                  'Actualizar'
                ) : (
                  'Crear'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
