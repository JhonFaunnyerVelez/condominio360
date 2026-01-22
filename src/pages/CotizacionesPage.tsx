// src/pages/CotizacionesPage.tsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Zap,
  Battery,
  Sun,
  TrendingUp,
  Phone,
  Mail,
  Search,
  Filter,
  X,
  RefreshCw,
  Clock,
  Edit,
  Plus,
  ChevronsLeft,
  ChevronsRight,
  Award,
  CheckCircle,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { getCotizaciones, deleteCotizacion, subscribeCotizaciones } from '../services/cotizacionesService';
import type { Cotizacion } from '../types/cotizacion';
import type { ManualQuotation, ManualQuotationFormData } from '../types/manualQuotation';
import { 
  subscribeToManualQuotations, 
  createManualQuotation, 
  updateManualQuotation, 
  deleteManualQuotation,
  terminateManualQuotation,
  getManualQuotations
} from '../services/manualQuotations.api';
import { useAuth } from '../contexts/AuthContext';
import ManualQuotationsTable from '../modules/quotations/components/ManualQuotationsTable';
import ManualQuotationModal from '../modules/quotations/components/ManualQuotationModal';
import QuotationViewModal from '../modules/quotations/components/QuotationViewModal';
import ProductQuotationsTable from '../modules/quotations/components/ProductQuotationsTable';
import ProductQuotationModal from '../modules/quotations/components/ProductQuotationModal';
import ProductQuotationViewModal from '../modules/quotations/components/ProductQuotationViewModal';
import type { ProductQuotation, ProductQuotationFormData } from '../types/productQuotation';
import { 
  subscribeToProductQuotations,
  createProductQuotation, 
  updateProductQuotation, 
  deleteProductQuotation,
  getProductQuotations
} from '../services/productQuotations.api';
import { notifications } from '../services/notifications.service';

export default function CotizacionesPage() {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [manualQuotations, setManualQuotations] = useState<ManualQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Main tabs: web vs manual vs products
  const [mainTab, setMainTab] = useState<'web' | 'manual' | 'products'>('manual');
  
  // Manual quotations modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<ManualQuotation | null>(null);
  const [viewingQuotation, setViewingQuotation] = useState<ManualQuotation | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  
  // Product quotations
  const [productQuotations, setProductQuotations] = useState<ProductQuotation[]>([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductQuotation, setEditingProductQuotation] = useState<ProductQuotation | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [viewingProductQuotation, setViewingProductQuotation] = useState<ProductQuotation | null>(null);
  const [isProductViewModalOpen, setIsProductViewModalOpen] = useState(false);
  
  // Estados para paginación y filtros de cotizaciones manuales
  const [manualCurrentPage, setManualCurrentPage] = useState(1);
  const [manualItemsPerPage, setManualItemsPerPage] = useState(10);
  const [manualTotal, setManualTotal] = useState(0);
  const [manualHasMore, setManualHasMore] = useState(false);
  const [manualLoading, setManualLoading] = useState(false);
  
  // Estados para paginación y filtros de cotizaciones de productos
  const [productCurrentPage, setProductCurrentPage] = useState(1);
  const [productItemsPerPage, setProductItemsPerPage] = useState(10);
  const [productTotal, setProductTotal] = useState(0);
  const [productHasMore, setProductHasMore] = useState(false);
  const [productLoading, setProductLoading] = useState(false);
  
  // Filter state for product quotations
  const [productFilter, setProductFilter] = useState<'all' | 'sin_terminar' | 'finalizada'>('all');
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productSelectedUsers, setProductSelectedUsers] = useState<string[]>([]);
  const [productFilterTipoSistema, setProductFilterTipoSistema] = useState<string>('todos');
  const [productFilterFechaDesde, setProductFilterFechaDesde] = useState('');
  const [productFilterFechaHasta, setProductFilterFechaHasta] = useState('');
  const [showProductFilters, setShowProductFilters] = useState(false);
  const [showProductUserDropdown, setShowProductUserDropdown] = useState(false);
  
  // Pagination state for manual quotations
  const [manualFilter, setManualFilter] = useState<'all' | 'sin_terminar' | 'finalizada' | 'aprobada'>('all');
  const [manualSearchTerm, setManualSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [manualFilterTipoSistema, setManualFilterTipoSistema] = useState<string>('todos');
  const [manualFilterFechaDesde, setManualFilterFechaDesde] = useState('');
  const [manualFilterFechaHasta, setManualFilterFechaHasta] = useState('');
  const [showManualFilters, setShowManualFilters] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  // Tabs for web quotations
  const [activeTab, setActiveTab] = useState<'todas' | 'pendiente' | 'en_revision' | 'terminado'>('todas');
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipoSistema, setFilterTipoSistema] = useState<string>('todos');
  const [filterFechaDesde, setFilterFechaDesde] = useState('');
  const [filterFechaHasta, setFilterFechaHasta] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribeWeb = subscribeCotizaciones(
      (items: Cotizacion[]) => {
        setCotizaciones(items);
        setLoading(false);
      },
      (err: any) => {
        setError(err?.message || 'Error en tiempo real al cargar cotizaciones');
        setLoading(false);
      }
    );

    const unsubscribeManual = subscribeToManualQuotations(
      (items: ManualQuotation[]) => {
        setManualQuotations(items);
      }
    );

    return () => {
      unsubscribeWeb();
      unsubscribeManual();
    };
  }, []);

  const handleSaveManualQuotation = async (formData: ManualQuotationFormData, quotationId?: string): Promise<string | void> => {
    if (!user?.uid) {
      throw new Error('Usuario no autenticado');
    }

    const userName = user.displayName || user.email || 'Usuario';
    const userPhotoURL = userProfile?.photoURL || '';
    
    if (quotationId || editingQuotation?.id) {
      const idToUpdate = quotationId || editingQuotation!.id!;
      console.log('🔍 Actualizando cotización con ID:', idToUpdate);
      await updateManualQuotation(idToUpdate, formData, user?.uid || '', userName, userPhotoURL);
      await notifications.showSuccess('¡Cotización Actualizada!', `La cotización manual de "${formData.clientName}" ha sido actualizada exitosamente`);
      return idToUpdate;
    } else {
      console.log('🔍 Creando nueva cotización');
      const newQuotationId = await createManualQuotation(formData, user.uid, userName, 'cosolar', userPhotoURL);
      await notifications.showSuccess('¡Cotización Creada!', `La cotización manual de "${formData.clientName}" ha sido creada exitosamente`);
      return newQuotationId;
    }
  };

  const handleEditManualQuotation = (quotation: ManualQuotation) => {
    setEditingQuotation(quotation);
    setIsModalOpen(true);
  };

  const handleDeleteManualQuotation = async (quotationId: string) => {
    await deleteManualQuotation(
      quotationId, 
      user?.uid || '', 
      userProfile?.displayName || user.email || '',
      user?.role
    );
  };

  const handleTerminateQuotation = async (quotationId: string) => {
    try {
      await terminateManualQuotation(
        quotationId,
        user?.uid,
        userProfile?.displayName || user.email || ''
      );
    } catch (error) {
      console.error('Error al devolver cotización a sin terminar:', error);
    }
  };

  const handleNewManualQuotation = () => {
    setEditingQuotation(null);
    setIsModalOpen(true);
  };

  const handleViewManualQuotation = (quotation: ManualQuotation) => {
    setViewingQuotation(quotation);
    setIsViewModalOpen(true);
  };

  const loadCotizaciones = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCotizaciones();
      setCotizaciones(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar cotizaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, clienteNombre: string) => {
    const confirmed = await notifications.showDeleteConfirmation(
      'Cotización Web',
      clienteNombre
    );

    if (confirmed) {
      try {
        await deleteCotizacion(id!);
        setCotizaciones(prev => prev.filter(cot => cot.id !== id));
        await notifications.showSuccess('¡Eliminada!', 'Cotización eliminada correctamente');
      } catch (err: any) {
        await notifications.showError('Error', err.message || 'Error al eliminar cotización');
      }
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterTipoSistema('todos');
    setFilterFechaDesde('');
    setFilterFechaHasta('');
    setCurrentPage(1);
  };

  // Product quotations real-time subscription
  useEffect(() => {
    if (mainTab === 'products' && userProfile?.organizationId) {
      setLoadingProducts(true);
      const unsubscribe = subscribeToProductQuotations(
        (quotations) => {
          setProductQuotations(quotations);
          setLoadingProducts(false);
        },
        userProfile.organizationId
      );

      return () => unsubscribe();
    }
  }, [mainTab, userProfile?.organizationId]);

  const handleNewProductQuotation = () => {
    setEditingProductQuotation(null);
    setIsProductModalOpen(true);
  };

  const handleEditProductQuotation = (quotation: ProductQuotation) => {
    setEditingProductQuotation(quotation);
    setIsProductModalOpen(true);
  };

  const handleViewProductQuotation = (quotation: ProductQuotation) => {
    setViewingProductQuotation(quotation);
    setIsProductViewModalOpen(true);
  };

  const handleSaveProductQuotation = async (formData: ProductQuotationFormData, quotationId?: string): Promise<string | void> => {
    if (!user) return;

    try {
      if (quotationId || editingProductQuotation?.id) {
        const idToUpdate = quotationId || editingProductQuotation!.id!;
        console.log('🔍 Actualizando cotización de productos con ID:', idToUpdate);
        console.log('🔍 Actualizando cotización de productos con ID:', idToUpdate);
        console.log('👤 Usuario que edita:', user.uid, userProfile?.displayName);
        await updateProductQuotation(
          idToUpdate,
          formData,
          user.uid,
          userProfile?.displayName || user.email || '',
          userProfile?.photoURL
        );
        await notifications.showSuccess('¡Cotización Actualizada!', `La cotización de "${formData.clientName}" ha sido actualizada exitosamente`);
        return idToUpdate;
      } else {
        console.log('🔍 Creando nueva cotización de productos');
        const newQuotationId = await createProductQuotation(
          formData,
          user.uid,
          userProfile?.displayName || user.email || '',
          userProfile?.photoURL,
          userProfile?.organizationId
        );
        await notifications.showSuccess('¡Cotización Creada!', `La cotización de "${formData.clientName}" ha sido creada exitosamente`);
        return newQuotationId;
      }
    } catch (error) {
      console.error('Error saving product quotation:', error);
      throw error;
    } finally {
      // Solo cerrar modal si se finaliza, mantener abierto si es borrador
      if (formData.status === 'finalizada') {
        setIsProductModalOpen(false);
        setEditingProductQuotation(null);
      }
    }
  };

  
  const handleDeleteProductQuotationRequest = async (quotationId: string, clientName: string) => {
    // Use centralized notifications service
    const confirmed = await notifications.showDeleteConfirmation(
      'Cotización de Productos',
      clientName
    );

    if (confirmed) {
      try {
        await deleteProductQuotation(
          quotationId, 
          user?.uid,
          userProfile?.displayName || user.email || ''
        );
        await notifications.showSuccess('¡Eliminada!', 'Cotización eliminada correctamente');
      } catch (error: any) {
        console.error('Error deleting quotation:', error);
        await notifications.showError('Error', error.message || 'Error al eliminar cotización');
      }
    }
  };

  const hasActiveFilters = searchTerm || filterTipoSistema !== 'todos' || filterFechaDesde || filterFechaHasta;

  const handleViewDetail = (id: string) => {
    navigate(`/cotizaciones/${id}`);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatDateTime = (date: any) => {
    if (!date) return '-';
    
    try {
      let dateObj: Date;
      
      if (date.toDate) {
        dateObj = date.toDate();
      } else if (typeof date === 'string') {
        dateObj = new Date(date);
      } else {
        return '-';
      }
      
      const dateStr = dateObj.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      
      const timeStr = dateObj.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      });
      
      return `${dateStr} - ${timeStr}`;
    } catch {
      return '-';
    }
  };

  const getEstadoBadge = (estado: string) => {
    const styles = {
      pendiente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      en_revision: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      aprobada: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      rechazada: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      terminado: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };
    
    const labels = {
      pendiente: 'Pendiente',
      en_revision: 'En Revisión',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
      terminado: 'Terminado',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[estado as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[estado as keyof typeof labels] || estado}
      </span>
    );
  };

  const getTipoSistemaBadge = (tipo: string) => {
    const styles = {
      'on-grid': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'off-grid': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'hibrido': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    };
    
    const labels = {
      'on-grid': 'On-Grid',
      'off-grid': 'Off-Grid',
      'hibrido': 'Híbrido',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[tipo as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[tipo as keyof typeof labels] || tipo}
      </span>
    );
  };

  // Ordenar cotizaciones por fecha DESC
  const sortedCotizaciones = useMemo(() => {
    return [...cotizaciones].sort((a, b) => {
      const dateA = a.creadoEn && typeof a.creadoEn === 'object' && 'toDate' in a.creadoEn 
        ? a.creadoEn.toDate().getTime() 
        : new Date(a.creadoEn).getTime();
      const dateB = b.creadoEn && typeof b.creadoEn === 'object' && 'toDate' in b.creadoEn 
        ? b.creadoEn.toDate().getTime() 
        : new Date(b.creadoEn).getTime();
      return dateB - dateA; // DESC (más reciente primero)
    });
  }, [cotizaciones]);

  // Filtrar cotizaciones
  const filteredCotizaciones = useMemo(() => {
    return sortedCotizaciones.filter((cot) => {
      // Filtro por tab activo
      if (activeTab !== 'todas') {
        if (cot.estado !== activeTab) return false;
      }
      // Filtro de búsqueda
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const matchesSearch = 
          cot.nombreCliente.toLowerCase().includes(search) ||
          cot.emailCliente.toLowerCase().includes(search) ||
          cot.telefonoCliente.toLowerCase().includes(search) ||
          cot.documento.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }

      // Filtro de tipo de sistema
      if (filterTipoSistema !== 'todos' && cot.cotizacion.tipoSistema !== filterTipoSistema) {
        return false;
      }

      // Filtro de fecha desde
      if (filterFechaDesde) {
        const cotFecha = cot.creadoEn && typeof cot.creadoEn === 'object' && 'toDate' in cot.creadoEn 
          ? cot.creadoEn.toDate() 
          : new Date(cot.creadoEn);
        const fechaDesde = new Date(filterFechaDesde);
        if (cotFecha < fechaDesde) return false;
      }

      // Filtro de fecha hasta
      if (filterFechaHasta) {
        const cotFecha = cot.creadoEn && typeof cot.creadoEn === 'object' && 'toDate' in cot.creadoEn 
          ? cot.creadoEn.toDate() 
          : new Date(cot.creadoEn);
        const fechaHasta = new Date(filterFechaHasta);
        fechaHasta.setHours(23, 59, 59, 999);
        if (cotFecha > fechaHasta) return false;
      }

      return true;
    });
  }, [sortedCotizaciones, activeTab, searchTerm, filterTipoSistema, filterFechaDesde, filterFechaHasta]);

  // Calcular paginación
  const totalPages = Math.ceil(filteredCotizaciones.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCotizaciones = filteredCotizaciones.slice(startIndex, endIndex);

  // Contar cotizaciones por estado
  const contarPorEstado = (estado: string) => {
    return sortedCotizaciones.filter(cot => cot.estado === estado).length;
  };

  // Funciones para filtros de productos
  const getUniqueProductUsers = () => {
    const userMap = new Map<string, { name: string }>();
    
    productQuotations.forEach(quotation => {
      if (quotation.createdBy && !userMap.has(quotation.createdBy)) {
        userMap.set(quotation.createdBy, {
          name: quotation.createdByName || 'Usuario desconocido'
        });
      }
    });
    
    return Array.from(userMap.entries()).map(([id, user]) => ({
      id,
      name: user.name
    }));
  };

  const countProductByStatus = (status: string) => {
    return productQuotations.filter(q => q.status === status).length;
  };

  const handleClearProductFilters = () => {
    setProductSearchTerm('');
    setProductSelectedUsers([]);
    setProductFilterTipoSistema('todos');
    setProductFilterFechaDesde('');
    setProductFilterFechaHasta('');
  };

  // Filtrar cotizaciones de productos
  const filteredProductQuotations = useMemo(() => {
    return productQuotations.filter((quotation) => {
      // Filter by status
      if (productFilter !== 'all' && quotation.status !== productFilter) {
        return false;
      }

      // Search filter
      if (productSearchTerm) {
        const search = productSearchTerm.toLowerCase();
        const matchesSearch = 
          quotation.clientName.toLowerCase().includes(search) ||
          quotation.clientDocument?.toLowerCase().includes(search) ||
          quotation.id?.toLowerCase().includes(search) || '';
        if (!matchesSearch) return false;
      }

      // User filter
      if (productSelectedUsers.length > 0 && !productSelectedUsers.includes(quotation.createdBy || '')) {
        return false;
      }

      // System type filter (products don't have systemType, so we skip this filter)
      // if (productFilterTipoSistema !== 'todos' && quotation.systemType !== productFilterTipoSistema) {
      //   return false;
      // }

      // Date filters
      if (productFilterFechaDesde) {
        const quotationDate = quotation.createdAt.toDate();
        const fromDate = new Date(productFilterFechaDesde);
        if (quotationDate < fromDate) return false;
      }

      if (productFilterFechaHasta) {
        const quotationDate = quotation.createdAt.toDate();
        const toDate = new Date(productFilterFechaHasta);
        toDate.setHours(23, 59, 59, 999);
        if (quotationDate > toDate) return false;
      }

      return true;
    });
  }, [productQuotations, productFilter, productSearchTerm, productSelectedUsers, productFilterTipoSistema, productFilterFechaDesde, productFilterFechaHasta]);

  // Paginación para cotizaciones de productos
  const productTotalItems = filteredProductQuotations.length;
  const productTotalPages = Math.ceil(productTotalItems / productItemsPerPage);
  const productStartIndex = (productCurrentPage - 1) * productItemsPerPage;
  const productEndIndex = productStartIndex + productItemsPerPage;
  const currentProductQuotations = filteredProductQuotations.slice(productStartIndex, productEndIndex);

  // Resetear página cuando cambian los filtros de productos
  useEffect(() => {
    setProductCurrentPage(1);
  }, [productFilter, productSearchTerm, productSelectedUsers, productFilterTipoSistema, productFilterFechaDesde, productFilterFechaHasta]);
  const getUniqueUsers = () => {
    const userMap = new Map<string, { name: string }>();
    
    manualQuotations.forEach(quotation => {
      if (quotation.createdBy && !userMap.has(quotation.createdBy)) {
        userMap.set(quotation.createdBy, {
          name: quotation.createdByName || 'Usuario desconocido'
        });
      }
    });
    
    return Array.from(userMap.entries()).map(([id, user]) => ({
      id,
      name: user.name
    }));
  };

  const countByStatus = (status: string) => {
    return manualQuotations.filter(q => q.status === status).length;
  };

  const handleClearManualFilters = () => {
    setManualSearchTerm('');
    setSelectedUsers([]);
    setManualFilterTipoSistema('todos');
    setManualFilterFechaDesde('');
    setManualFilterFechaHasta('');
  };

  // Filtrar cotizaciones manuales
  const filteredManualQuotations = useMemo(() => {
    return manualQuotations.filter((quotation) => {
      // Filter by status
      if (manualFilter !== 'all' && quotation.status !== manualFilter) {
        return false;
      }

      // Search filter
      if (manualSearchTerm) {
        const search = manualSearchTerm.toLowerCase();
        const matchesSearch = 
          quotation.clientName.toLowerCase().includes(search) ||
          quotation.clientDocument?.toLowerCase().includes(search) ||
          quotation.id?.toLowerCase().includes(search) || '';
        if (!matchesSearch) return false;
      }

      // User filter
      if (selectedUsers.length > 0 && !selectedUsers.includes(quotation.createdBy || '')) {
        return false;
      }

      // System type filter
      if (manualFilterTipoSistema !== 'todos' && quotation.systemType !== manualFilterTipoSistema) {
        return false;
      }

      // Date filters
      if (manualFilterFechaDesde) {
        const quotationDate = quotation.createdAt.toDate();
        const fromDate = new Date(manualFilterFechaDesde);
        if (quotationDate < fromDate) return false;
      }

      if (manualFilterFechaHasta) {
        const quotationDate = quotation.createdAt.toDate();
        const toDate = new Date(manualFilterFechaHasta);
        toDate.setHours(23, 59, 59, 999);
        if (quotationDate > toDate) return false;
      }

      return true;
    });
  });

  // Función para cargar cotizaciones manuales con filtros y paginación desde BD
  const loadManualQuotations = useCallback(async () => {
    if (!user?.organizationId) return;
    
    try {
      setManualLoading(true);
      
      const options = {
        page: manualCurrentPage,
        limit: manualItemsPerPage,
        status: manualFilter !== 'all' ? manualFilter : undefined,
        search: manualSearchTerm || undefined,
        startDate: manualFilterFechaDesde ? new Date(manualFilterFechaDesde) : undefined,
        endDate: manualFilterFechaHasta ? new Date(manualFilterFechaHasta) : undefined
      };
      
      const result = await getManualQuotations(user.organizationId, options);
      setManualQuotations(result.quotations);
      setManualTotal(result.total);
      setManualHasMore(result.hasMore);
    } catch (error) {
      console.error('Error al cargar cotizaciones manuales:', error);
    } finally {
      setManualLoading(false);
    }
  }, [user?.organizationId, manualCurrentPage, manualItemsPerPage, manualFilter, manualSearchTerm, manualFilterFechaDesde, manualFilterFechaHasta]);
  
  // Función para cargar cotizaciones de productos con filtros y paginación desde BD
  const loadProductQuotations = useCallback(async () => {
    if (!user?.organizationId) return;
    
    try {
      setProductLoading(true);
      
      const options = {
        page: productCurrentPage,
        limit: productItemsPerPage,
        status: productFilter !== 'all' ? productFilter : undefined,
        search: productSearchTerm || undefined,
        startDate: productFilterFechaDesde ? new Date(productFilterFechaDesde) : undefined,
        endDate: productFilterFechaHasta ? new Date(productFilterFechaHasta) : undefined
      };
      
      const result = await getProductQuotations(user.organizationId, options);
      setProductQuotations(result.quotations);
      setProductTotal(result.total);
      setProductHasMore(result.hasMore);
    } catch (error) {
      console.error('Error al cargar cotizaciones de productos:', error);
    } finally {
      setProductLoading(false);
    }
  }, [user?.organizationId, productCurrentPage, productItemsPerPage, productFilter, productSearchTerm, productFilterFechaDesde, productFilterFechaHasta]);

  // Paginación para cotizaciones manuales
  const manualTotalItems = filteredManualQuotations.length;
  const manualTotalPages = Math.ceil(manualTotalItems / manualItemsPerPage);
  const manualStartIndex = (manualCurrentPage - 1) * manualItemsPerPage;
  const manualEndIndex = manualStartIndex + manualItemsPerPage;
  const currentManualQuotations = filteredManualQuotations.slice(manualStartIndex, manualEndIndex);

  // Cargar cotizaciones manuales cuando cambian filtros o página
  useEffect(() => {
    if (mainTab === 'manual') {
      loadManualQuotations();
    }
  }, [loadManualQuotations, mainTab]);
  
  // Cargar cotizaciones de productos cuando cambian filtros o página
  useEffect(() => {
    if (mainTab === 'products') {
      loadProductQuotations();
    }
  }, [loadProductQuotations, mainTab]);
  
  // Resetear página cuando cambian los filtros manuales
  useEffect(() => {
    setManualCurrentPage(1);
  }, [manualFilter, manualSearchTerm, selectedUsers, manualFilterTipoSistema, manualFilterFechaDesde, manualFilterFechaHasta]);
  
  // Resetear página cuando cambian los filtros de productos
  useEffect(() => {
    setProductCurrentPage(1);
  }, [productFilter, productSearchTerm, productSelectedUsers, productFilterTipoSistema, productFilterFechaDesde, productFilterFechaHasta]);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Cargando cotizaciones...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-6 py-4 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-lg shadow-sm border ${
        mainTab === 'web' 
          ? 'bg-gradient-to-r from-sky-400 to-sky-500 dark:from-sky-600 dark:to-sky-700 border-sky-200 dark:border-sky-600'
          : mainTab === 'manual'
          ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 dark:from-emerald-600 dark:to-emerald-700 border-emerald-200 dark:border-emerald-600'
          : 'bg-gradient-to-r from-violet-400 to-violet-500 dark:from-violet-600 dark:to-violet-700 border-violet-200 dark:border-violet-600'
      }`}>
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg bg-white/20 backdrop-blur-sm`}>
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {mainTab === 'web' 
                  ? 'Cotizaciones Web'
                  : mainTab === 'manual'
                  ? 'Cotizar Proyectos'
                  : 'Cotizar Productos'
                }
              </h1>
              <p className={`text-sm mt-1 opacity-90`}>
                {mainTab === 'web' 
                  ? `${filteredCotizaciones.length} de ${cotizaciones.length} cotizaciones`
                  : mainTab === 'manual'
                  ? 'Crea cotizaciones manuales de proyectos solares'
                  : 'Crea cotizaciones de productos con IVA'
                }
              </p>
            </div>
          </div>
          {mainTab === 'web' && (
            <button
              onClick={loadCotizaciones}
              className="flex items-center gap-2 px-3 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          )}
        </div>
      </div>

      {/* Main Tabs: Web vs Manual */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex">
          <button
            onClick={() => setMainTab('manual')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              mainTab === 'manual'
                ? 'text-white bg-emerald-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Edit className="w-4 h-4" />
              <span>Proyectos</span>
            </div>
          </button>
          
          <button
            onClick={() => setMainTab('products')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              mainTab === 'products'
                ? 'text-white bg-violet-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-violet-50 hover:text-violet-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Productos</span>
            </div>
          </button>
          
          <button
            onClick={() => setMainTab('web')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              mainTab === 'web'
                ? 'text-white bg-sky-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Web</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                mainTab === 'web'
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {cotizaciones.length}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Content based on main tab */}
      {mainTab === 'products' ? (
        <>
          {/* New Product Quotation Button */}
          <div className="flex justify-end mb-4">
            <button
              onClick={handleNewProductQuotation}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors font-medium shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              Nueva Cotización
            </button>
          </div>

          {/* Status Tabs */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="flex">
              <button
                type="button"
                onClick={() => setProductFilter('all')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative border-0 outline-none focus:outline-none focus:ring-0 ${
                  productFilter === 'all'
                    ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 border-b-2 border-violet-500 dark:border-violet-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                Todas ({productQuotations.length})
                {productFilter === 'all' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600 dark:bg-violet-400"></div>
                )}
              </button>
              <button
                type="button"
                onClick={() => setProductFilter('sin_terminar')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative border-0 outline-none focus:outline-none focus:ring-0 ${
                  productFilter === 'sin_terminar'
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-b-2 border-amber-500 dark:border-amber-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                Sin Terminar ({countProductByStatus('sin_terminar')})
                {productFilter === 'sin_terminar' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400"></div>
                )}
              </button>
              <button
                type="button"
                onClick={() => setProductFilter('finalizada')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative border-0 outline-none focus:outline-none focus:ring-0 ${
                  productFilter === 'finalizada'
                    ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 border-b-2 border-violet-500 dark:border-violet-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                Finalizadas ({countProductByStatus('finalizada')})
                {productFilter === 'finalizada' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600 dark:bg-violet-400"></div>
                )}
              </button>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            {/* Search and Filter Row */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por cédula, ID de cotización o nombre del cliente..."
                  value={productSearchTerm}
                  onChange={(e) => setProductSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              
              {/* User Filter */}
              <div className="relative">
                <div className="relative">
                  <button
                    onClick={() => setShowProductUserDropdown(!showProductUserDropdown)}
                    className="px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm min-w-[200px] text-left flex items-center justify-between"
                  >
                    <span>
                      {productSelectedUsers.length === 0 
                        ? 'Seleccionar usuarios' 
                        : `${productSelectedUsers.length} usuario${productSelectedUsers.length === 1 ? '' : 's'} seleccionado${productSelectedUsers.length === 1 ? '' : 's'}`
                      }
                    </span>
                    <Filter className="w-4 h-4 ml-2" />
                  </button>
                  
                  {/* Dropdown */}
                  {showProductUserDropdown && (
                    <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                      <div className="p-3">
                        <div className="mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={productSelectedUsers.length === 0}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setProductSelectedUsers([]);
                                }
                              }}
                              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                            />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              Todos los usuarios
                            </span>
                          </label>
                        </div>
                        
                        {getUniqueProductUsers().map((user) => (
                          <label key={user.id} className="flex items-center gap-2 cursor-pointer py-1 hover:bg-gray-50 dark:hover:bg-gray-700 px-1 rounded">
                            <input
                              type="checkbox"
                              checked={productSelectedUsers.includes(user.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setProductSelectedUsers([...productSelectedUsers, user.id]);
                                } else {
                                  setProductSelectedUsers(productSelectedUsers.filter(id => id !== user.id));
                                }
                              }}
                              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {user.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Filters Button */}
              <button
                onClick={() => setShowProductFilters(!showProductFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                  showProductFilters || (productFilterFechaDesde || productFilterFechaHasta)
                    ? 'bg-violet-50 dark:bg-violet-900/30 border-violet-500 text-violet-700 dark:text-violet-300'
                    : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                <Filter className="w-5 h-5" />
                Filtros
                {(productFilterFechaDesde || productFilterFechaHasta) && (
                  <span className="ml-1 px-2 py-0.5 bg-violet-600 text-white text-xs rounded-full">
                    {[productFilterFechaDesde, productFilterFechaHasta].filter(Boolean).length}
                  </span>
                )}
              </button>
              
              {/* Clear Filters */}
              {(productSearchTerm || productSelectedUsers.length > 0 || productFilterFechaDesde || productFilterFechaHasta) && (
                <button
                  onClick={handleClearProductFilters}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Limpiar todo
                </button>
              )}
            </div>
            
            {/* Advanced Filters */}
            {showProductFilters && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Fecha Desde
                    </label>
                    <input
                      type="date"
                      value={productFilterFechaDesde}
                      onChange={(e) => setProductFilterFechaDesde(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Fecha Hasta
                    </label>
                    <input
                      type="date"
                      value={productFilterFechaHasta}
                      onChange={(e) => setProductFilterFechaHasta(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Product Quotations Table */}
          <ProductQuotationsTable
            quotations={currentProductQuotations}
            loading={loadingProducts}
            onEdit={handleEditProductQuotation}
            onView={handleViewProductQuotation}
            onDeleteRequest={handleDeleteProductQuotationRequest}
          />

          {/* Pagination */}
          {productTotalItems > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Items per page */}
                <div className="flex items-center gap-2">
                  <select
                    value={productItemsPerPage}
                    onChange={(e) => {
                      setProductItemsPerPage(Number(e.target.value));
                      setProductCurrentPage(1);
                    }}
                    className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <span className="text-sm text-gray-700 dark:text-gray-300">registros por página</span>
                </div>
                
                {/* Page info */}
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Mostrando <span className="font-semibold">{productStartIndex + 1}</span> a{' '}
                  <span className="font-semibold">{Math.min(productEndIndex, productTotalItems)}</span> de{' '}
                  <span className="font-semibold">{productTotalItems}</span> registros totales
                </div>
                
                {/* Page navigation */}
                <div className="flex items-center gap-2">
                  {/* First page */}
                  <button
                    onClick={() => setProductCurrentPage(1)}
                    disabled={productCurrentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Primera página"
                  >
                    <ChevronsLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  </button>
                  
                  {/* Previous page */}
                  <button
                    onClick={() => setProductCurrentPage(productCurrentPage - 1)}
                    disabled={productCurrentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Página anterior"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, productTotalPages) }, (_, i) => {
                      let pageNum;
                      if (productTotalPages <= 5) {
                        pageNum = i + 1;
                      } else if (productCurrentPage <= 3) {
                        pageNum = i + 1;
                      } else if (productCurrentPage >= productTotalPages - 2) {
                        pageNum = productTotalPages - 4 + i;
                      } else {
                        pageNum = productCurrentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setProductCurrentPage(pageNum)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            productCurrentPage === pageNum
                              ? 'bg-violet-600 text-white'
                              : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Next page */}
                  <button
                    onClick={() => setProductCurrentPage(productCurrentPage + 1)}
                    disabled={productCurrentPage === productTotalPages}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Página siguiente"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  </button>
                  
                  {/* Last page */}
                  <button
                    onClick={() => setProductCurrentPage(productTotalPages)}
                    disabled={productCurrentPage === productTotalPages}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Última página"
                  >
                    <ChevronsRight className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Product Quotation Modal */}
          <ProductQuotationModal
            isOpen={isProductModalOpen}
            onClose={() => {
              setIsProductModalOpen(false);
              setEditingProductQuotation(null);
            }}
            onSave={handleSaveProductQuotation}
            editingQuotation={editingProductQuotation}
          />

          {/* Product Quotation View Modal */}
          <ProductQuotationViewModal
            isOpen={isProductViewModalOpen}
            onClose={() => {
              setIsProductViewModalOpen(false);
              setViewingProductQuotation(null);
            }}
            quotation={viewingProductQuotation}
          />
        </>
      ) : mainTab === 'manual' ? (
        <>
          {/* New Quotation Button */}
          <div className="flex justify-end mb-4">
            <button
              onClick={handleNewManualQuotation}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              Nueva Cotización
            </button>
          </div>

          {/* Manual Quotations Table */}
          <ManualQuotationsTable
            quotations={manualQuotations}
            onEdit={handleEditManualQuotation}
            onDelete={handleDeleteManualQuotation}
            onView={handleViewManualQuotation}
            onTerminate={handleTerminateQuotation}
          />

          {/* Manual Quotation Modal */}
          <ManualQuotationModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setEditingQuotation(null);
            }}
            onSave={handleSaveManualQuotation}
            editingQuotation={editingQuotation}
          />
        </>
      ) : (
        <>
      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex flex-wrap">
          <button
            onClick={() => setActiveTab('todas')}
            className={`flex-1 min-w-[100px] px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              activeTab === 'todas'
                ? 'text-white bg-sky-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span>Todas</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === 'todas'
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {cotizaciones.length}
              </span>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('pendiente')}
            className={`flex-1 min-w-[100px] px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              activeTab === 'pendiente'
                ? 'text-white bg-amber-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-amber-50 hover:text-amber-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span>Pendientes</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === 'pendiente'
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {contarPorEstado('pendiente')}
              </span>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('en_revision')}
            className={`flex-1 min-w-[100px] px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              activeTab === 'en_revision'
                ? 'text-white bg-sky-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span>Revisión</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === 'en_revision'
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {contarPorEstado('en_revision')}
              </span>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('terminado')}
            className={`flex-1 min-w-[100px] px-4 py-3 text-sm font-medium transition-all duration-200 border-0 outline-none focus:outline-none focus:ring-0 ${
              activeTab === 'terminado'
                ? 'text-white bg-emerald-500 shadow-sm transform scale-[1.02]'
                : 'text-gray-600 dark:text-gray-400 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span>Terminadas</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === 'terminado'
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {contarPorEstado('terminado')}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        {/* Búsqueda */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, email, teléfono o documento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              showFilters || hasActiveFilters
                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
            {hasActiveFilters && (
              <span className="ml-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {[searchTerm, filterTipoSistema !== 'todos', filterFechaDesde, filterFechaHasta].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo de Sistema
                </label>
                <select
                  value={filterTipoSistema}
                  onChange={(e) => setFilterTipoSistema(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todos">Todos los sistemas</option>
                  <option value="on-grid">On-Grid</option>
                  <option value="off-grid">Off-Grid</option>
                  <option value="hibrido">Híbrido</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha Desde
                </label>
                <input
                  type="date"
                  value={filterFechaDesde}
                  onChange={(e) => setFilterFechaDesde(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  value={filterFechaHasta}
                  onChange={(e) => setFilterFechaHasta(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <button
                  onClick={handleClearFilters}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lista de Cotizaciones */}
      <div className="space-y-4">
        {currentCotizaciones.map((cotizacion) => (
          <div
            key={cotizacion.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
          >
            {/* Header de la tarjeta */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {cotizacion.nombreCliente}
                    </h3>
                    {getEstadoBadge(cotizacion.estado)}
                    {getTipoSistemaBadge(cotizacion.cotizacion.tipoSistema)}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {cotizacion.telefonoCliente}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {cotizacion.emailCliente}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDateTime(cotizacion.creadoEn)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contenido de la tarjeta */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Potencia del Sistema */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <Sun className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Potencia</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {cotizacion.cotizacion.potenciaRecomendadaTexto}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {cotizacion.cotizacion.paneles?.cantidad || 0} paneles × {cotizacion.cotizacion.paneles?.potencia_unitaria || 0}W
                    </p>
                  </div>
                </div>

                {/* Inversores */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Inversores</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {cotizacion.cotizacion.inversor?.cantidad || 0}x
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {cotizacion.cotizacion.inversor?.modelo_sugerido || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Ahorro Anual */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Ahorro Anual</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(cotizacion.cotizacion.ahorros?.ahorroAnual || 0)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Reducción {cotizacion.cotizacion.ahorros?.reduccionEnergia || '0%'}
                    </p>
                  </div>
                </div>

                {/* Inversión Total */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Inversión</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(cotizacion.cotizacion.costos?.total || 0)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      ROI: {cotizacion.cotizacion.ahorros?.retornoInversionTexto || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Datos de Factura */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Consumo Mensual</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {cotizacion.datosFactura.consumoKwh} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Factura Actual</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(cotizacion.datosFactura.costoTotal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Nueva Factura</p>
                    <p className="font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(cotizacion.cotizacion.ahorros?.nuevaFacturaMensual || 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer con acciones */}
            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                {cotizacion.cotizacion.baterias?.aplica && (
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <Battery className="w-4 h-4" />
                    {cotizacion.cotizacion.baterias.cantidad} baterías
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleViewDetail(cotizacion.id!)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <Eye className="w-4 h-4" />
                  Ver Detalle
                </button>
                <button
                  onClick={() => handleDelete(cotizacion.id!, cotizacion.nombreCliente)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Paginación mejorada */}
      {filteredCotizaciones.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Info de paginación */}
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Mostrando <span className="font-semibold text-gray-900 dark:text-white">{startIndex + 1}</span> a{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{Math.min(endIndex, filteredCotizaciones.length)}</span> de{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{filteredCotizaciones.length}</span> cotizaciones
              </div>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value={5}>5 por página</option>
                <option value={10}>10 por página</option>
                <option value={20}>20 por página</option>
                <option value={50}>50 por página</option>
              </select>
            </div>

            {/* Controles de paginación */}
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Primera
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {/* Números de página */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Última
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {cotizaciones.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No hay cotizaciones
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Las cotizaciones aparecerán aquí cuando se generen
          </p>
        </div>
      )}

      {/* No results state */}
      {cotizaciones.length > 0 && filteredCotizaciones.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No se encontraron resultados
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Intenta ajustar los filtros de búsqueda
          </p>
          <button
            onClick={handleClearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <X className="w-4 h-4" />
            Limpiar filtros
          </button>
        </div>
      )}
        </>
      )}

      {/* View Quotation Modal */}
      <QuotationViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingQuotation(null);
        }}
        quotation={viewingQuotation}
      />
    </div>
  );
}
