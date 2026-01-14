import { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, Search, ShoppingCart, Package, Tag, X, FileText, AlertCircle } from 'lucide-react';
import type { Product } from '../../products/types';
import type { Category } from '../../categories/types';
import type { SystemType } from '../../../types/manualQuotation';
import { getProducts } from '../../../services/products.api';
import { getCategories } from '../../../services/categories.api';
import GenerationCard from './GenerationCard';
import StorageCard from './StorageCard';
import CostBreakdownCard from './CostBreakdownCard';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../../components/ui/tooltip';

interface QuotationItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface ManualQuotationBuilderProps {
  onSave?: (items: QuotationItem[]) => void;
  initialItems?: any[];
  systemType: SystemType;
  onSystemTypeChange?: (type: SystemType) => void;
  initialTramite?: number;
  initialLogistica?: number;
  initialManoDeObra?: number;
  initialDiscount?: number;
  initialDiscountType?: 'percentage' | 'fixed';
  onCostsChange?: (costs: { tramite: number; logistica: number; manoDeObra: number; discount: number; discountType: 'percentage' | 'fixed' }) => void;
  // Generation data
  initialKwpPerPanel?: number;
  initialHorasDia?: number;
  initialVentaKWpBase?: number;
  initialPotenciaKWh?: number;
  onGenerationDataChange?: (data: { kwpPerPanel?: number; horasDia?: number; ventaKWpBase?: number; potenciaKWh?: number }) => void;
  // Storage data
  initialKwhPerBattery?: number;
  onStorageDataChange?: (data: { batteryCount: number; kwhMaxPorBateria: number; kwhMaxAlDia: number; kwhMaxAlMes: number }) => void;
}

export default function ManualQuotationBuilder({ 
  onSave, 
  initialItems, 
  systemType, 
  onSystemTypeChange, 
  initialTramite, 
  initialLogistica, 
  initialManoDeObra, 
  initialDiscount, 
  initialDiscountType, 
  onCostsChange, 
  initialKwpPerPanel, 
  initialHorasDia, 
  initialVentaKWpBase, 
  initialPotenciaKWh, 
  onGenerationDataChange,
  initialKwhPerBattery,
  onStorageDataChange
}: ManualQuotationBuilderProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<QuotationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  
  // Track current generation data values for cost breakdown calculation
  const [currentPotenciaKWh, setCurrentPotenciaKWh] = useState<number | undefined>(initialPotenciaKWh);
  const [currentVentaKWpBase, setCurrentVentaKWpBase] = useState<number | undefined>(initialVentaKWpBase);

  // Sync local state when initial props change (when loading a saved quotation)
  useEffect(() => {
    console.log('🔄 Syncing generation data from props:', {
      initialPotenciaKWh,
      initialVentaKWpBase,
      initialKwpPerPanel,
      initialHorasDia
    });
    setCurrentPotenciaKWh(initialPotenciaKWh);
    setCurrentVentaKWpBase(initialVentaKWpBase);
  }, [initialPotenciaKWh, initialVentaKWpBase]);

  // Load initial items when editing
  useEffect(() => {
    // Mark as loaded once products are available
    if (products.length > 0 && !itemsLoaded) {
      if (initialItems && initialItems.length > 0) {
        // Load existing items when editing
        const loadedItems: QuotationItem[] = initialItems.map((item: any) => {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            return {
              product,
              quantity: item.quantity,
              subtotal: item.subtotal
            };
          }
          return null;
        }).filter((item): item is QuotationItem => item !== null);
        
        setSelectedItems(loadedItems);
      }
      // Always mark as loaded once products are ready, even for new quotations
      setItemsLoaded(true);
      console.log('✅ Items loaded and ready');
    }
  }, [initialItems, products, itemsLoaded]);

  // Notify parent whenever items change
  useEffect(() => {
    console.log('🔔 useEffect triggered - selectedItems changed:', selectedItems.length, 'items');
    console.log('🔍 itemsLoaded:', itemsLoaded, 'onSave exists:', !!onSave);
    if (onSave && itemsLoaded) {
      console.log('📤 ManualQuotationBuilder calling onSave with items:', selectedItems);
      onSave(selectedItems);
    } else {
      console.log('⚠️ Not calling onSave - itemsLoaded:', itemsLoaded, 'onSave:', !!onSave);
    }
  }, [selectedItems, itemsLoaded, onSave]);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  useEffect(() => {
    let filtered = products.filter(p => p.active);

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(p => 
        p.categoryIds.some(catId => selectedCategories.includes(catId))
      );
    }

    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategories, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setFilteredProducts(data.filter(p => p.active));
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data.filter(c => c.active));
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => {
      const wasSelected = prev.includes(categoryId);
      const newCategories = wasSelected
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId];
      return newCategories;
    });
  };

  const clearCategoryFilters = () => {
    setSelectedCategories([]);
  };

  const addProduct = (product: Product) => {
    const existingItem = selectedItems.find(item => item.product.id === product.id);
    
    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      const newItem = {
        product,
        quantity: 1,
        subtotal: product.price
      };
      
      // Check if product is a panel
      const isPanel = product.name.toLowerCase().includes('panel') || 
                      product.description.toLowerCase().includes('panel');
      
      // If it's a panel, add it at the beginning; otherwise, add at the end
      if (isPanel) {
        const newItems = [newItem, ...selectedItems];
        setSelectedItems(newItems);
      } else {
        const newItems = [...selectedItems, newItem];
        setSelectedItems(newItems);
      }
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeProduct(productId);
      return;
    }

    setSelectedItems(selectedItems.map(item => 
      item.product.id === productId
        ? { ...item, quantity: newQuantity, subtotal: item.product.price * newQuantity }
        : item
    ));
  };

  const removeProduct = (productId: string) => {
    setSelectedItems(selectedItems.filter(item => item.product.id !== productId));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };


  // Check if quotation has at least one panel product
  const hasPanelProduct = selectedItems.some(item => 
    item.product.name.toLowerCase().includes('panel') ||
    item.product.description.toLowerCase().includes('panel')
  );

  // Check if quotation has at least one battery product (required for OFF_GRID and HIBRIDO)
  const hasBatteryProduct = selectedItems.some(item => 
    item.product.name.toLowerCase().includes('bateria') ||
    item.product.name.toLowerCase().includes('batería') ||
    item.product.description.toLowerCase().includes('bateria') ||
    item.product.description.toLowerCase().includes('batería')
  );

  // Count total panels in quotation
  const panelCount = selectedItems
    .filter(item => 
      item.product.name.toLowerCase().includes('panel') ||
      item.product.description.toLowerCase().includes('panel')
    )
    .reduce((sum, item) => sum + item.quantity, 0);

  // Count total batteries in quotation
  const batteryCount = selectedItems
    .filter(item => {
      // Get category names from product
      const categoryNames = item.product.categoryIds 
        ? item.product.categoryIds.map(id => {
            const category = categories.find(cat => cat.id === id);
            return category ? category.name : '';
          }).filter(name => name) // Remove empty names
        : [];
      
      // Check if ANY category matches battery types (case-insensitive, trimmed)
      const isBattery = categoryNames.some(cat => 
        cat.trim().toLowerCase() === 'bateria litio' || 
        cat.trim().toLowerCase() === 'bateria gel'
      );
      return isBattery;
    })
    .reduce((sum, item) => sum + item.quantity, 0);

  // Calculate VENTA EN PROYECTO for cost breakdown
  // Use current editable values if available, otherwise use defaults based on system type
  const defaultPotenciaKWh = systemType === 'OFF_GRID' ? 11 : 10;
  const defaultVentaKWpBase = systemType === 'ON_GRID' ? 3300000 : 
                              systemType === 'OFF_GRID' ? 4500000 : 5500000;
  
  const potenciaKWh = currentPotenciaKWh || defaultPotenciaKWh;
  const ventaKWpBase = currentVentaKWpBase || defaultVentaKWpBase;
  const ventaEnProyecto = potenciaKWh * ventaKWpBase;

  return (
    <div className="space-y-6">

      {/* Product Selector and Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Product Selector - Left Side */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-600" />
              Productos Disponibles
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {filteredProducts.length} productos
            </span>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Category Filters */}
          {categories.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Filtrar por categoría
                  </span>
                </div>
                {selectedCategories.length > 0 && (
                  <button
                    onClick={clearCategoryFilters}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Limpiar
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const isSelected = selectedCategories.includes(category.id);
                  return (
                    <button
                      key={category.id}
                      onClick={() => toggleCategory(category.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                      style={isSelected && category.color ? { backgroundColor: category.color } : {}}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"></div>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Cargando productos...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredProducts.map((product) => {
                const primaryImage = product.images.find(img => img.isPrimary) || product.images[0];
                const isAdded = selectedItems.some(item => item.product.id === product.id);
                
                return (
                  <div
                    key={product.id}
                    className={`border rounded-lg p-3 transition-all hover:shadow-md ${
                      isAdded 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-750'
                    }`}
                  >
                    <div className="flex gap-3">
                      {primaryImage && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <img
                                src={primaryImage.url}
                                alt={product.name}
                                className="w-16 h-16 rounded-md object-cover flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                              />
                            </TooltipTrigger>
                            <TooltipContent sideOffset={5} className="p-2 max-w-sm">
                              <div className="space-y-2">
                                <img 
                                  src={primaryImage.url} 
                                  alt={product.name}
                                  className="h-48 w-48 object-contain rounded-sm mx-auto"
                                />
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                  {product.description}
                                </p>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                          {product.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <button
                            onClick={() => addProduct(product)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isAdded
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                            title="Agregar a cotización"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {filteredProducts.length === 0 && (
                <div className="col-span-2 text-center py-12">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm ? 'No se encontraron productos' : 'No hay productos disponibles'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quotation Cart - Right Side */}
      <div className="lg:col-span-1">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 sticky top-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <ShoppingCart className="w-6 h-6 text-green-600" />
            Cotización
            {selectedItems.length > 0 && (
              <span className="text-sm font-normal bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full">
                {selectedItems.length} {selectedItems.length === 1 ? 'producto' : 'productos'}
              </span>
            )}
          </h2>

          {selectedItems.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Agrega productos para comenzar tu cotización
              </p>
            </div>
          ) : (
            <>
              {/* Selected Items */}
              <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto pr-2">
                {selectedItems.map((item) => {
                  const primaryImage = item.product.images.find(img => img.isPrimary) || item.product.images[0];
                  
                  return (
                    <div
                      key={item.product.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-750"
                    >
                      <div className="flex gap-2 mb-2">
                        {primaryImage && (
                          <img
                            src={primaryImage.url}
                            alt={item.product.name}
                            className="w-12 h-12 rounded object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                            {item.product.name}
                          </h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {formatCurrency(item.product.price)} c/u
                          </p>
                        </div>
                        <button
                          onClick={() => removeProduct(item.product.id)}
                          className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors flex-shrink-0"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-lg transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.product.id, parseInt(e.target.value) || 1)}
                            className="w-16 text-center border-0 bg-transparent text-sm font-semibold focus:ring-0 text-gray-900 dark:text-white"
                            min="1"
                          />
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-r-lg transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="font-bold text-sm text-gray-900 dark:text-white">
                          {formatCurrency(item.subtotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
      </div>

      {/* Generation and Cost Breakdown in same row */}
      {selectedItems.length > 0 && panelCount > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GenerationCard
            systemType={systemType}
            panelCount={panelCount}
            onSystemTypeChange={onSystemTypeChange}
            initialKwpPerPanel={initialKwpPerPanel}
            initialHorasDia={initialHorasDia}
            initialVentaKWpBase={initialVentaKWpBase}
            initialPotenciaKWh={initialPotenciaKWh}
            onKwpPerPanelChange={(value) => onGenerationDataChange?.({ kwpPerPanel: value })}
            onHorasDiaChange={(value) => onGenerationDataChange?.({ horasDia: value })}
            onVentaKWpChange={(value) => {
              setCurrentVentaKWpBase(value);
              onGenerationDataChange?.({ ventaKWpBase: value });
            }}
            onPotenciaKWhChange={(value) => {
              setCurrentPotenciaKWh(value);
              onGenerationDataChange?.({ potenciaKWh: value });
            }}
          />
          <CostBreakdownCard
            ventaEnProyecto={ventaEnProyecto}
            initialTramite={initialTramite}
            initialLogistica={initialLogistica}
            initialManoDeObra={initialManoDeObra}
            initialDiscount={initialDiscount}
            initialDiscountType={initialDiscountType}
            onCostsChange={onCostsChange}
          />
        </div>
      )}

      {/* Storage Card - Only for OFF_GRID and HIBRIDO systems */}
      {selectedItems.length > 0 && (systemType === 'OFF_GRID' || systemType === 'HIBRIDO') && (
        <StorageCard
          systemType={systemType}
          batteryCount={batteryCount}
          initialKwhPerBattery={initialKwhPerBattery}
          onStorageDataChange={(data) => {
            onStorageDataChange?.({ ...data, batteryCount });
          }}
        />
      )}

      {/* Validation Warnings - Before Summary */}
      {selectedItems.length > 0 && (
        <div className="space-y-4">
          {/* Panel Requirement Warning */}
          {!hasPanelProduct && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300 mb-1">
                    Producto Panel Requerido
                  </h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    La cotización debe incluir al menos un producto de categoría Panel. Por favor, agrega un panel antes de guardar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Battery Warning for ON_GRID Systems */}
          {systemType === 'ON_GRID' && hasBatteryProduct && (
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-orange-800 dark:text-orange-300 mb-1">
                    Sistema ON GRID No Requiere Baterías
                  </h3>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    Los sistemas ON GRID no utilizan baterías ya que están conectados directamente a la red eléctrica. Por favor, elimina las baterías de la cotización o cambia el tipo de sistema a OFF GRID o HÍBRIDO.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Battery Requirement Warning for OFF_GRID and HIBRIDO */}
          {(systemType === 'OFF_GRID' || systemType === 'HIBRIDO') && !hasBatteryProduct && (
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-purple-800 dark:text-purple-300 mb-1">
                    Batería Requerida para Sistema {systemType === 'OFF_GRID' ? 'OFF GRID' : 'HÍBRIDO'}
                  </h3>
                  <p className="text-sm text-purple-700 dark:text-purple-400">
                    Los sistemas OFF GRID e HÍBRIDO requieren al menos una batería para almacenamiento de energía.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary Table - Below Products */}
      {selectedItems.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-800 dark:to-emerald-800 px-6 py-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Resumen de Cotización
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Producto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Cantidad
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {selectedItems.map((item, index) => {
                  const primaryImage = item.product.images.find(img => img.isPrimary) || item.product.images[0];
                  return (
                    <tr key={item.product.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {index + 1}
                          </span>
                          {primaryImage && (
                            <img
                              src={primaryImage.url}
                              alt={item.product.name}
                              className="w-12 h-12 rounded object-cover"
                            />
                          )}
                          <div>
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {item.product.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs line-clamp-2">
                          {item.product.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                          {item.quantity}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
