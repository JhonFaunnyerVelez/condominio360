import { useState, useEffect } from 'react';
import { X, Trash2, Save, MessageCircle, Search, AlertCircle } from 'lucide-react';
import type { ProductQuotation, ProductQuotationFormData, ProductQuotationItem, IVARate } from '../../../types/productQuotation';
import type { Product } from '../../../modules/products/types';
import ProductSelector from './ProductSelector';

interface ProductQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: ProductQuotationFormData, quotationId?: string) => Promise<string | void>;
  editingQuotation?: ProductQuotation | null;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export default function ProductQuotationModal({
  isOpen,
  onClose,
  onSave,
  editingQuotation,
}: ProductQuotationModalProps) {
  const [quotationId, setQuotationId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientDocument, setClientDocument] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [notes, setNotes] = useState('Esta cotización tiene una validez de veintiún (21) días calendario a partir de la fecha de emisión.\n\nCondiciones de pago:\n* Transferencia\n* Tarjeta de crédito o débito\n* Contado');
  const [items, setItems] = useState<ProductQuotationItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [logistica, setLogistica] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const handleSearchClient = async () => {
    if (!clientDocument.trim()) {
      setError('Ingresa un número de cédula para buscar');
      return;
    }

    try {
      setSearching(true);
      setError(null);
      
      // Buscar en ambas tablas de cotizaciones sin filtro de organizationId por ahora
      // para encontrar todos los registros con ese documento
      const [productResult, manualResult] = await Promise.all([
        // Buscar directamente en la colección sin filtro de org
        fetchAllProductQuotations(),
        fetchAllManualQuotations()
      ]);
      
      // Combinar resultados de ambas tablas y ordenar por fecha (más reciente primero)
      const allQuotations = [...productResult, ...manualResult]
        .filter((q: any) => q.clientDocument === clientDocument.trim())
        .sort((a: any, b: any) => {
          // Ordenar por createdAt (más reciente primero)
          const dateA = a.createdAt?.toMillis?.() || a.createdAt?.seconds || 0;
          const dateB = b.createdAt?.toMillis?.() || b.createdAt?.seconds || 0;
          return dateB - dateA;
        });
      
      const existingQuotation = allQuotations[0]; // Tomar el más reciente
      
      if (existingQuotation) {
        // Cargar datos del cliente de la cotización más reciente encontrada
        setClientName(existingQuotation.clientName);
        setClientEmail(existingQuotation.clientEmail || '');
        setClientPhone(existingQuotation.clientPhone || '');
        setClientAddress(existingQuotation.clientAddress || '');
        
        // Mostrar mensaje de éxito verde
        setError(`✅ Cliente encontrado: ${existingQuotation.clientName}`);
        setTimeout(() => setError(null), 3000);
        
        // Log para debugging
        console.log('🎯 Cliente encontrado:', existingQuotation.clientName, 'de cotización más reciente');
      } else {
        setError('❌ No se encontró un cliente con ese número de cédula');
        setTimeout(() => setError(null), 3000);
      }
    } catch (err: any) {
      console.error('Error en búsqueda:', err);
      setError('❌ Error al buscar cliente: ' + (err.message || 'Intente nuevamente'));
      setTimeout(() => setError(null), 3000);
    } finally {
      setSearching(false);
    }
  };

  // Función auxiliar para obtener todas las cotizaciones de productos sin filtro
  const fetchAllProductQuotations = async () => {
    const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
    const { db } = await import('../../../lib/firebase');
    const q = query(
      collection(db, 'productQuotations'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as any);
  };

  // Función auxiliar para obtener todas las cotizaciones manuales sin filtro
  const fetchAllManualQuotations = async () => {
    const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
    const { db } = await import('../../../lib/firebase');
    const q = query(
      collection(db, 'manualQuotations'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as any);
  };

  const handleWhatsAppContact = () => {
    if (!clientPhone.trim()) return;
    
    // Formatear el número de teléfono (eliminar espacios, guiones, etc.)
    const phoneNumber = clientPhone.replace(/\s+/g, '').replace(/-/g, '').replace(/\(/g, '').replace(/\)/g, '');
    
    // Crear mensaje predeterminado
    const message = encodeURIComponent(`Hola, te contacto desde condominio360. Estoy interesado en obtener una cotización para productos. ¿Podrían proporcionarme más información?`);
    
    // Abrir WhatsApp Web
    const whatsappUrl = `https://wa.me/57${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  // Load editing quotation data
  useEffect(() => {
    if (editingQuotation) {
      setQuotationId(editingQuotation.id || null);
      setClientName(editingQuotation.clientName);
      setClientEmail(editingQuotation.clientEmail || '');
      setClientPhone(editingQuotation.clientPhone || '');
      setClientDocument(editingQuotation.clientDocument || '');
      setClientAddress(editingQuotation.clientAddress || '');
      setNotes(editingQuotation.notes || '');
      setItems(editingQuotation.items);
      setDiscount(editingQuotation.discount || 0);
      setDiscountType(editingQuotation.discountType || 'percentage');
      setLogistica(editingQuotation.logistica || 0);
    }
  }, [editingQuotation, isOpen]);

  const resetForm = () => {
    setQuotationId(null);
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientDocument('');
    setClientAddress('');
    setNotes('Esta cotización tiene una validez de veintiún (21) días calendario a partir de la fecha de emisión.\n\nCondiciones de pago:\n* Transferencia\n* Tarjeta de crédito o débito\n* Contado');
    setItems([]);
    setDiscount(0);
    setDiscountType('percentage');
    setLogistica(0);
    setError(null);
  };

  const handleProductSelect = (product: Product) => {
    const newItem: any = {
      productId: product.id!,
      productName: product.name,
      productDescription: product.description || '',
      quantity: 1,
      unitPrice: product.price || 0,
      ivaRate: 0,
      subtotal: product.price || 0,
      ivaAmount: 0,
      totalWithIVA: product.price || 0
    };

    // Only add optional fields if they exist
    if (product.images?.[0]?.url) {
      newItem.productImage = product.images[0].url;
    }
    if (product.technicalSheet) {
      newItem.technicalSheet = product.technicalSheet;
    }

    setItems([...items, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    const newItems = [...items];
    newItems[index].quantity = quantity;
    newItems[index].subtotal = newItems[index].unitPrice * quantity;
    newItems[index].ivaAmount = (newItems[index].subtotal * newItems[index].ivaRate) / 100;
    newItems[index].totalWithIVA = newItems[index].subtotal + newItems[index].ivaAmount;
    setItems(newItems);
  };

  const handleIVAChange = (index: number, ivaRate: IVARate) => {
    const newItems = [...items];
    newItems[index].ivaRate = ivaRate;
    newItems[index].ivaAmount = (newItems[index].subtotal * ivaRate) / 100;
    newItems[index].totalWithIVA = newItems[index].subtotal + newItems[index].ivaAmount;
    setItems(newItems);
  };

  // Calculate totals
  const subtotalProducts = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalIVA = items.reduce((sum, item) => sum + item.ivaAmount, 0);
  const discountAmount = discountType === 'percentage' 
    ? (subtotalProducts * discount) / 100 
    : discount;
  const total = subtotalProducts + totalIVA - discountAmount + logistica;

  const canFinalize = () => {
    return clientName.trim() && 
           clientEmail.trim() && 
           clientPhone.trim() && 
           items.length > 0;
  };

  const handleSave = async (saveStatus: 'sin_terminar' | 'finalizada' | 'aprobada') => {
    setError(null);

    if (!clientName.trim()) {
      setError('El nombre del cliente es requerido');
      return;
    }

    if (saveStatus === 'finalizada' && !canFinalize()) {
      setError('Completa todos los campos requeridos para finalizar');
      return;
    }

    try {
      setSaving(true);
      const formData: ProductQuotationFormData = {
        clientName,
        clientEmail,
        clientPhone,
        clientDocument,
        clientAddress,
        items,
        status: saveStatus,
        notes,
        discount,
        discountType,
        logistica
      };
      
      const result = await onSave(formData, quotationId || undefined);
      
      // If a new quotation was created (returned ID), store it for future updates
      if (result && typeof result === 'string' && !quotationId) {
        setQuotationId(result);
      }
      
      // Solo cerrar modal si se finaliza, mantener abierto si es borrador
      if (saveStatus === 'finalizada') {
        resetForm();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error al guardar la cotización');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {editingQuotation ? 'Editar Cotización de Productos' : 'Nueva Cotización de Productos'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className={`mb-4 p-4 border rounded-lg flex items-start gap-2 ${
              error.includes('✅') 
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            }`}>
              <div className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                error.includes('✅') 
                  ? 'bg-green-500 rounded-full flex items-center justify-center' 
                  : ''
              }`}>
                {error.includes('✅') ? (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414l4 4a1 1 0 001.414 1.414l-4-4a1 1 0 00-1.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                )}
              </div>
              <p className={`text-sm ${
                error.includes('✅') 
                  ? 'text-green-600 dark:text-green-300' 
                  : 'text-red-600 dark:text-red-400'
              }`}>{error}</p>
            </div>
          )}

          {/* Client Information */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Información del Cliente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cédula *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={clientDocument}
                    onChange={(e) => setClientDocument(e.target.value)}
                    className="w-full px-3 py-2 pr-20 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="1234567890"
                  />
                  <button
                    onClick={handleSearchClient}
                    disabled={searching || !clientDocument.trim()}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Buscar cliente por cédula"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre del Cliente *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="Nombre completo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Teléfono <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full px-3 py-2 pr-20 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="3001234567"
                  />
                  {clientPhone.trim() && (
                    <button
                      onClick={handleWhatsAppContact}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                      title="Contactar por WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Dirección
                </label>
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="Dirección completa"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notas (Opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-y"
                  placeholder="Notas adicionales..."
                />
              </div>
            </div>
          </div>

          {/* Products Section */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Productos
            </h3>
            
            {/* Product Selector */}
            <ProductSelector
              onProductSelect={handleProductSelect}
              selectedProductIds={items.map(item => item.productId)}
            />

            {/* Products Table */}
            {items.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-300">Foto</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-300">Producto</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-300">Cantidad</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-700 dark:text-gray-300">Precio Unit.</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-700 dark:text-gray-300">Subtotal</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-300">IVA</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-700 dark:text-gray-300">Valor IVA</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-700 dark:text-gray-300">Total</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-300">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-2">
                          {item.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="w-12 h-12 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                              <span className="text-xs text-gray-400">Sin foto</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                          {item.productName}
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 1)}
                            className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          />
                        </td>
                        <td className="px-4 py-2 text-right text-sm text-gray-900 dark:text-white">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-4 py-2 text-right text-sm text-gray-900 dark:text-white">
                          {formatCurrency(item.subtotal)}
                        </td>
                        <td className="px-4 py-2">
                          <select
                            value={item.ivaRate}
                            onChange={(e) => handleIVAChange(index, parseInt(e.target.value) as IVARate)}
                            className="w-24 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                          >
                            <option value={0}>0%</option>
                            <option value={16}>16%</option>
                            <option value={19}>19%</option>
                          </select>
                        </td>
                        <td className="px-4 py-2 text-right text-sm text-gray-900 dark:text-white">
                          {formatCurrency(item.ivaAmount)}
                        </td>
                        <td className="px-4 py-2 text-right text-sm font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(item.totalWithIVA)}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            onClick={() => handleRemoveItem(index)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Totals Section */}
          {items.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Resumen
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Subtotal Productos:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(subtotalProducts)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Total IVA:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalIVA)}</span>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-gray-700 dark:text-gray-300">Descuento:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      className="w-32 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
                      className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value="percentage">%</option>
                      <option value="fixed">$</option>
                    </select>
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      -{formatCurrency(discountAmount)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-gray-700 dark:text-gray-300">Logística:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={logistica}
                      onChange={(e) => setLogistica(parseFloat(e.target.value) || 0)}
                      className="w-32 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(logistica)}
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-300 dark:border-gray-600 pt-3 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">TOTAL:</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Cancelar
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSave('sin_terminar')}
              disabled={saving || !clientName.trim()}
              className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar Borrador'}
            </button>
            <button
              onClick={() => handleSave('finalizada')}
              disabled={saving || !canFinalize()}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              title={!canFinalize() ? 'Completa todos los requisitos para finalizar' : ''}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Finalizar Cotización'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
