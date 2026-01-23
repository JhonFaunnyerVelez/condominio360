import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ProductQuotationsTable from '../modules/quotations/components/ProductQuotationsTable';
import ProductQuotationModal from '../modules/quotations/components/ProductQuotationModal';
import {
  getProductQuotations,
  createProductQuotation,
  updateProductQuotation,
} from '../services/productQuotations.api';
import type { ProductQuotation, ProductQuotationFormData } from '../types/productQuotation';
import { Plus } from 'lucide-react';

export default function ProductQuotationsPage() {
  const { user, userProfile } = useAuth();
  const [quotations, setQuotations] = useState<ProductQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<ProductQuotation | null>(null);

  useEffect(() => {
    loadQuotations();
  }, [userProfile?.organizationId]);

  const loadQuotations = async () => {
    try {
      setLoading(true);
      const data = await getProductQuotations(userProfile?.organizationId);
      setQuotations(data.quotations);
    } catch (error) {
      console.error('Error loading product quotations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingQuotation(null);
    setIsModalOpen(true);
  };

  const handleEdit = (quotation: ProductQuotation) => {
    setEditingQuotation(quotation);
    setIsModalOpen(true);
  };

  const handleSaveQuotation = async (formData: ProductQuotationFormData) => {
    if (!user) return;

    try {
      if (editingQuotation?.id) {
        // Update existing quotation
        await updateProductQuotation(
          editingQuotation.id,
          formData,
          userProfile?.displayName || user.email || '',
          userProfile?.photoURL
        );
      } else {
        // Create new quotation
        await createProductQuotation(
          formData,
          user.uid,
          userProfile?.displayName || user.email || '',
          userProfile?.photoURL,
          userProfile?.organizationId
        );
      }
      
      await loadQuotations();
      setIsModalOpen(false);
      setEditingQuotation(null);
    } catch (error) {
      console.error('Error saving product quotation:', error);
      throw error;
    }
  };

  const handleView = (quotation: ProductQuotation) => {
    // TODO: Implement view functionality
    console.log('View quotation:', quotation);
  };

  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Cotización de Productos
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gestiona las cotizaciones de productos con IVA
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nueva Cotización
        </button>
      </div>

      {/* Quotations Table */}
      <ProductQuotationsTable
        quotations={quotations}
        loading={loading}
        onEdit={handleEdit}
        onView={handleView}
        onRefresh={loadQuotations}
      />

      {/* Quotation Modal */}
      <ProductQuotationModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingQuotation(null);
        }}
        onSave={handleSaveQuotation}
        editingQuotation={editingQuotation}
      />
    </div>
  );
}
