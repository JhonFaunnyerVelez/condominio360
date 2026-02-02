import { useState, useEffect, useCallback } from 'react';
import { X, Save, User, Mail, Phone, AlertCircle, CheckCircle, Home, MessageCircle, Search } from 'lucide-react';
import type { ManualQuotation, ManualQuotationFormData, ManualQuotationItem } from '../../../types/manualQuotation';
import type { Category } from '../../../modules/categories/types';
import { getCategories } from '../../../services/categories.api';
import ManualQuotationBuilder from './ManualQuotationBuilder';

interface ManualQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: ManualQuotationFormData, quotationId?: string) => Promise<string | void>;
  editingQuotation?: ManualQuotation | null;
}

export default function ManualQuotationModal({
  isOpen,
  onClose,
  onSave,
  editingQuotation,
}: ManualQuotationModalProps) {
  const [quotationId, setQuotationId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientDocument, setClientDocument] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [systemType, setSystemType] = useState<'ON_GRID' | 'OFF_GRID' | 'HIBRIDO'>('ON_GRID');
  const [notes, setNotes] = useState('Esta cotización tiene una validez de veintiún (21) días calendario a partir de la fecha de emisión.\n\nCondiciones de pago:\n* Transferencia\n* Tarjeta de crédito o débito\n* Contado');
  const [items, setItems] = useState<ManualQuotationItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesData = await getCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    loadCategories();
  }, []);
  
  // Helper function to get category names
  const getCategoryNames = (categoryIds: string[]): string => {
    return categoryIds
      .map((id) => categories.find((cat) => cat.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const handleWhatsAppContact = () => {
    if (!clientPhone.trim()) return;
    
    // Formatear el número de teléfono (eliminar espacios, guiones, etc.)
    const phoneNumber = clientPhone.replace(/\s+/g, '').replace(/-/g, '').replace(/\(/g, '').replace(/\)/g, '');
    
    // Crear mensaje predeterminado
    const message = encodeURIComponent(`Hola, te contacto desde condominio360. Estoy interesado en obtener una cotización para un sistema solar. ¿Podrían proporcionarme más información?`);
    
    // Abrir WhatsApp Web
    const whatsappUrl = `https://wa.me/57${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };
  
  // Debug: Log items state changes
  useEffect(() => {
    console.log('🎯 ManualQuotationModal - items state updated:', items.length, 'items');
    console.log('📝 Items details:', items);
  }, [items]);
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
  // Cost breakdown
  const [tramite, setTramite] = useState(0);
  const [logistica, setLogistica] = useState(0);
  const [manoDeObra, setManoDeObra] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  // Generation data
  const [kwpPerPanel, setKwpPerPanel] = useState<number>(595);
  const [horasDia, setHorasDia] = useState<number>();
  const [ventaKWpBase, setVentaKWpBase] = useState<number>();
  const [potenciaKWh, setPotenciaKWh] = useState<number>();
  // Storage data
  const [batteryCount, setBatteryCount] = useState<number>(0);
  const [kwhMaxPorBateria, setKwhMaxPorBateria] = useState<number>(4.8);
  const [kwhMaxAlDia, setKwhMaxAlDia] = useState<number>(0);
  const [kwhMaxAlMes, setKwhMaxAlMes] = useState<number>(0);

  useEffect(() => {
    if (editingQuotation) {
      setQuotationId(editingQuotation.id || null);
      setClientName(editingQuotation.clientName);
      setClientEmail(editingQuotation.clientEmail || '');
      setClientPhone(editingQuotation.clientPhone || '');
      setClientDocument(editingQuotation.clientDocument || '');
      setClientAddress(editingQuotation.clientAddress || '');
      setSystemType(editingQuotation.systemType);
      
      setNotes(editingQuotation.notes || '');
      setItems(editingQuotation.items);
      setTramite(editingQuotation.tramite || 0);
      setLogistica(editingQuotation.logistica || 0);
      setManoDeObra(editingQuotation.manoDeObra || 0);
      setDiscount(editingQuotation.discount || 0);
      setDiscountType(editingQuotation.discountType || 'percentage');
      setKwpPerPanel(editingQuotation.kwpPerPanel || 595);
      setHorasDia(editingQuotation.horasDia);
      setVentaKWpBase(editingQuotation.ventaKWpBase);
      setPotenciaKWh(editingQuotation.potenciaKWh);
      setBatteryCount(editingQuotation.batteryCount || 0);
      setKwhMaxPorBateria(editingQuotation.kwhMaxPorBateria || 4.8);
      setKwhMaxAlDia(editingQuotation.kwhMaxAlDia || 0);
      setKwhMaxAlMes(editingQuotation.kwhMaxAlMes || 0);
    } else {
      resetForm();
    }
  }, [editingQuotation, isOpen]);

  const resetForm = () => {
    setQuotationId(null);
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientDocument('');
    setClientAddress('');
    setSystemType('ON_GRID');
    setNotes('Esta cotización tiene una validez de veintiún (21) días calendario a partir de la fecha de emisión.\n\nCondiciones de pago:\n* Transferencia\n* Tarjeta de crédito o débito\n* Contado');
    setItems([]);
    setTramite(0);
    setLogistica(0);
    setManoDeObra(0);
    setDiscount(0);
    setDiscountType('percentage');
    setKwpPerPanel(595);
    setHorasDia(undefined);
    setVentaKWpBase(undefined);
    setPotenciaKWh(undefined);
    setBatteryCount(0);
    setKwhMaxPorBateria(4.8);
    setKwhMaxAlDia(0);
    setKwhMaxAlMes(0);
    setError(null);
  };

  const handleSave = async (saveStatus: 'sin_terminar' | 'finalizada' | 'aprobada') => {
    setError(null);

    // Basic validation - always required
    if (!clientName.trim()) {
      setError('El nombre del cliente es requerido');
      return;
    }

    // Additional validations only for finalized/approved quotations
    if (saveStatus === 'finalizada' || saveStatus === 'aprobada') {
      if (!clientEmail.trim()) {
        setError('El email del cliente es requerido para finalizar la cotización');
        return;
      }
      if (!clientPhone.trim()) {
        setError('El teléfono del cliente es requerido para finalizar la cotización');
        return;
      }
      if (items.length === 0) {
        setError('Debes agregar al menos un producto para finalizar la cotización');
        return;
      }
      // Check if at least one panel product is included
      const hasPanelProduct = items.some(item => 
        item.productName.toLowerCase().includes('panel') ||
        item.productDescription.toLowerCase().includes('panel')
      );

      if (!hasPanelProduct) {
        setError('La cotización debe incluir al menos un producto de categoría Panel');
        return;
      }

      // Check if battery is required for OFF_GRID and HIBRIDO systems
      console.log('System Type:', systemType);
      console.log('Items:', items.map(i => ({ name: i.productName, desc: i.productDescription })));
      
      if (systemType === 'OFF_GRID' || systemType === 'HIBRIDO') {
        const hasBatteryProduct = items.some(item => {
          const nameMatch = item.productName.toLowerCase().includes('bateria') || 
                           item.productName.toLowerCase().includes('batería');
          const descMatch = item.productDescription.toLowerCase().includes('bateria') || 
                           item.productDescription.toLowerCase().includes('batería');
          console.log(`Checking ${item.productName}: nameMatch=${nameMatch}, descMatch=${descMatch}`);
          return nameMatch || descMatch;
        });

        console.log('Has Battery Product:', hasBatteryProduct);

        if (!hasBatteryProduct) {
          setError(`Los sistemas ${systemType === 'OFF_GRID' ? 'OFF GRID' : 'HÍBRIDO'} requieren al menos una batería`);
          return;
        }
      }
    }

    try {
      setSaving(true);
      console.log('💾 Guardando cotización con items:', items);
      const formData: ManualQuotationFormData = {
        clientName,
        clientEmail,
        clientPhone,
        clientDocument,
        clientAddress,
        systemType,
        systemCapacity: potenciaKWh !== undefined ? String(potenciaKWh) : undefined,
        items,
        status: saveStatus,
        notes,
        tramite: tramite || 0,
        logistica: logistica || 0,
        manoDeObra: manoDeObra || 0,
        discount: discount || 0,
        discountType: discountType || 'percentage',
        kwpPerPanel,
        horasDia,
        ventaKWpBase,
        potenciaKWh,
        batteryCount,
        kwhMaxPorBateria,
        kwhMaxAlDia,
        kwhMaxAlMes,
      };
      console.log('📦 FormData completo:', formData);
      const result = await onSave(formData, quotationId || undefined);
      
      // If a new quotation was created (returned ID), store it for future updates
      if (result && typeof result === 'string' && !quotationId) {
        setQuotationId(result);
      }
      
      // Only close and reset if finalizing, otherwise keep modal open for continued editing
      if (saveStatus === 'finalizada' || saveStatus === 'aprobada') {
        resetForm();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error al guardar la cotización');
    } finally {
      setSaving(false);
    }
  };

  const handleItemsUpdate = useCallback((updatedItems: any[]) => {
    console.log('🔄 handleItemsUpdate called with:', updatedItems);
    const quotationItems: ManualQuotationItem[] = updatedItems.map(item => {
      const quotationItem: any = {
        productId: item.product.id,
        productName: item.product.name,
        productDescription: item.product.description,
        categoryName: getCategoryNames(item.product.categoryIds) || 'Sin categoría',
        quantity: item.quantity,
        unitPrice: item.product.price,
        subtotal: item.subtotal,
      };
      
      // Only add productImage if it exists
      const imageUrl = item.product.images?.find((img: any) => img.isPrimary)?.url || item.product.images?.[0]?.url;
      if (imageUrl) {
        quotationItem.productImage = imageUrl;
      }
      
      // Only add technicalSheet if it exists
      if (item.product.technicalSheet) {
        quotationItem.technicalSheet = item.product.technicalSheet;
      }
      
      return quotationItem;
    });
    console.log('✅ Setting items to:', quotationItems);
    setItems(quotationItems);
  }, []);

  // Check if finalize button should be disabled
  const canFinalize = () => {
    if (items.length === 0) return false;

    // Check if at least one panel product is included
    const hasPanelProduct = items.some(item => 
      item.productName.toLowerCase().includes('panel') ||
      item.productDescription.toLowerCase().includes('panel')
    );

    if (!hasPanelProduct) return false;

    // Check if battery is required for OFF_GRID and HIBRIDO systems
    if (systemType === 'OFF_GRID' || systemType === 'HIBRIDO') {
      const hasBatteryProduct = items.some(item => 
        item.productName.toLowerCase().includes('bateria') ||
        item.productName.toLowerCase().includes('batería') ||
        item.productDescription.toLowerCase().includes('bateria') ||
        item.productDescription.toLowerCase().includes('batería')
      );

      if (!hasBatteryProduct) return false;
    }

    return true;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-start justify-center min-h-screen px-4 pt-4 pb-20">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-[95vw] my-8">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {editingQuotation ? 'Editar Cotización Manual' : 'Nueva Cotización Manual'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Real-time Validation Status */}
            <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Estado de Validación en Tiempo Real
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Draft Requirements */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                  <p className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">📝 Guardar Borrador</p>
                  <div className="space-y-1.5">
                    <div className={`flex items-center gap-2 text-xs ${
                      clientName.trim() ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {clientName.trim() ? '✅' : '⭕'} Nombre del cliente
                    </div>
                  </div>
                  <div className={`mt-3 px-3 py-1.5 rounded text-xs font-semibold text-center ${
                    clientName.trim() 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {clientName.trim() ? '✅ LISTO PARA GUARDAR' : '❌ FALTA NOMBRE'}
                  </div>
                </div>

                {/* Finalize Requirements */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                  <p className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">✅ Finalizar Cotización</p>
                  <div className="space-y-1.5">
                    <div className={`flex items-center gap-2 text-xs ${
                      clientName.trim() ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {clientName.trim() ? '✅' : '⭕'} Nombre del cliente
                    </div>
                    <div className={`flex items-center gap-2 text-xs ${
                      clientEmail.trim() ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {clientEmail.trim() ? '✅' : '⭕'} Email del cliente
                    </div>
                    <div className={`flex items-center gap-2 text-xs ${
                      clientPhone.trim() ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {clientPhone.trim() ? '✅' : '⭕'} Teléfono del cliente
                    </div>
                    <div className={`flex items-center gap-2 text-xs ${
                      items.length > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {items.length > 0 ? '✅' : '⭕'} Al menos un producto {items.length > 0 && `(${items.length} agregados)`}
                    </div>
                    <div className={`flex items-center gap-2 text-xs ${
                      items.some(item => 
                        item.productName.toLowerCase().includes('panel') ||
                        item.productDescription.toLowerCase().includes('panel')
                      ) ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {items.some(item => 
                        item.productName.toLowerCase().includes('panel') ||
                        item.productDescription.toLowerCase().includes('panel')
                      ) ? '✅' : '⭕'} Debe incluir un Panel
                    </div>
                    {(systemType === 'OFF_GRID' || systemType === 'HIBRIDO') && (
                      <div className={`flex items-center gap-2 text-xs ${
                        items.some(item => 
                          item.productName.toLowerCase().includes('bateria') ||
                          item.productName.toLowerCase().includes('batería') ||
                          item.productDescription.toLowerCase().includes('bateria') ||
                          item.productDescription.toLowerCase().includes('batería')
                        ) ? 'text-green-600 dark:text-green-400' : 'text-orange-500 dark:text-orange-400'
                      }`}>
                        {items.some(item => 
                          item.productName.toLowerCase().includes('bateria') ||
                          item.productName.toLowerCase().includes('batería') ||
                          item.productDescription.toLowerCase().includes('bateria') ||
                          item.productDescription.toLowerCase().includes('batería')
                        ) ? '✅' : '⚠️'} Debe incluir Batería ({systemType === 'OFF_GRID' ? 'OFF GRID' : 'HÍBRIDO'})
                      </div>
                    )}
                  </div>
                  <div className={`mt-3 px-3 py-1.5 rounded text-xs font-semibold text-center ${
                    (() => {
                      const hasPanel = items.some(item => 
                        item.productName.toLowerCase().includes('panel') ||
                        item.productDescription.toLowerCase().includes('panel')
                      );
                      const hasBattery = items.some(item => 
                        item.productName.toLowerCase().includes('bateria') ||
                        item.productName.toLowerCase().includes('batería') ||
                        item.productDescription.toLowerCase().includes('bateria') ||
                        item.productDescription.toLowerCase().includes('batería')
                      );
                      const needsBattery = systemType === 'OFF_GRID' || systemType === 'HIBRIDO';
                      const allValid = clientName.trim() && clientEmail.trim() && clientPhone.trim() && 
                                      items.length > 0 && hasPanel && (!needsBattery || hasBattery);
                      return allValid
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
                    })()
                  }`}>
                    {(() => {
                      const hasPanel = items.some(item => 
                        item.productName.toLowerCase().includes('panel') ||
                        item.productDescription.toLowerCase().includes('panel')
                      );
                      const hasBattery = items.some(item => 
                        item.productName.toLowerCase().includes('bateria') ||
                        item.productName.toLowerCase().includes('batería') ||
                        item.productDescription.toLowerCase().includes('bateria') ||
                        item.productDescription.toLowerCase().includes('batería')
                      );
                      const needsBattery = systemType === 'OFF_GRID' || systemType === 'HIBRIDO';
                      const allValid = clientName.trim() && clientEmail.trim() && clientPhone.trim() && 
                                      items.length > 0 && hasPanel && (!needsBattery || hasBattery);
                      return allValid ? '✅ LISTO PARA FINALIZAR' : '❌ FALTAN CAMPOS';
                    })()}
                  </div>
                </div>
              </div>
            </div>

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

            {/* Client Information Form */}
            <div className="mb-4 bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Información del Cliente
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Documento <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={clientDocument}
                      onChange={(e) => setClientDocument(e.target.value)}
                      className="w-full px-3 py-1.5 pr-20 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="CC o NIT"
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
                    Nombre Completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="Nombre del cliente"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email <span className="text-gray-400 text-xs">(requerido para finalizar)</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full pl-10 pr-20 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="300 123 4567"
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
                    Dirección <span className="text-gray-400 text-xs">(Opcional)</span>
                  </label>
                  <div className="relative">
                    <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="w-full pl-10 pr-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="Calle 123 #45-67, Ciudad"
                    />
                  </div>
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

            {/* Product Builder */}
            <ManualQuotationBuilder 
              onSave={handleItemsUpdate}
              initialItems={editingQuotation?.items}
              systemType={systemType}
              onSystemTypeChange={setSystemType}
              initialTramite={tramite}
              initialLogistica={logistica}
              initialManoDeObra={manoDeObra}
              initialDiscount={discount}
              initialDiscountType={discountType}
              onCostsChange={(costs) => {
                setTramite(costs.tramite);
                setLogistica(costs.logistica);
                setManoDeObra(costs.manoDeObra);
                setDiscount(costs.discount);
                setDiscountType(costs.discountType);
              }}
              initialKwpPerPanel={kwpPerPanel}
              initialHorasDia={horasDia}
              initialVentaKWpBase={ventaKWpBase}
              initialPotenciaKWh={potenciaKWh}
              onGenerationDataChange={(data) => {
                if (data.kwpPerPanel !== undefined) setKwpPerPanel(data.kwpPerPanel);
                if (data.horasDia !== undefined) setHorasDia(data.horasDia);
                if (data.ventaKWpBase !== undefined) setVentaKWpBase(data.ventaKWpBase);
                if (data.potenciaKWh !== undefined) setPotenciaKWh(data.potenciaKWh);
              }}
              initialKwhPerBattery={kwhMaxPorBateria}
              onStorageDataChange={(data) => {
                setBatteryCount(data.batteryCount);
                setKwhMaxPorBateria(data.kwhMaxPorBateria);
                setKwhMaxAlDia(data.kwhMaxAlDia);
                setKwhMaxAlMes(data.kwhMaxAlMes);
              }}
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              disabled={saving}
            >
              Cancelar
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleSave('sin_terminar')}
                disabled={saving || !clientName.trim()}
                className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                <Save className="w-5 h-5" />
                {saving ? 'Guardando...' : 'Guardar Borrador'}
              </button>
              <button
                onClick={() => handleSave('finalizada')}
                disabled={saving || !clientName.trim() || !clientEmail.trim() || !clientPhone.trim() || items.length === 0}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                title={!canFinalize() ? 'Completa todos los requisitos para finalizar' : ''}
              >
                <CheckCircle className="w-5 h-5" />
                {saving ? 'Guardando...' : 'Marcar como Finalizada'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
