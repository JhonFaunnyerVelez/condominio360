import { 
  collection, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  setDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ProductQuotation, ProductQuotationFormData, ProductQuotationItem } from '../types/productQuotation';
import { logAction } from './logService';
import { LogAction, LogEntity } from '../types/log';

const PRODUCT_QUOTATIONS_COLLECTION = 'productQuotations';

// Subscribe to product quotations in real-time
export const subscribeToProductQuotations = (
  callback: (quotations: ProductQuotation[]) => void,
  organizationId?: string
) => {
  let q = query(
    collection(db, PRODUCT_QUOTATIONS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  if (organizationId) {
    q = query(
      collection(db, PRODUCT_QUOTATIONS_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('createdAt', 'desc')
    );
  }

  return onSnapshot(q, (snapshot) => {
    const quotations = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ProductQuotation));
    callback(quotations);
  });
};

// Calculate IVA for a single item
export const calculateItemIVA = (item: ProductQuotationItem): number => {
  const subtotal = item.unitPrice * item.quantity;
  return (subtotal * item.ivaRate) / 100;
};

// Calculate totals for quotation
export const calculateQuotationTotals = (
  items: ProductQuotationItem[],
  discount: number = 0,
  discountType: 'percentage' | 'fixed' = 'percentage',
  logistica: number = 0
) => {
  // Calculate subtotal (sum of all products without IVA)
  const subtotalProducts = items.reduce((sum, item) => {
    return sum + (item.unitPrice * item.quantity);
  }, 0);

  // Calculate total IVA
  const totalIVA = items.reduce((sum, item) => {
    return sum + calculateItemIVA(item);
  }, 0);

  // Calculate discount amount
  const discountAmount = discountType === 'percentage' 
    ? (subtotalProducts * discount) / 100 
    : discount;

  // Calculate final total
  const total = subtotalProducts + totalIVA - discountAmount + logistica;

  return {
    subtotalProducts,
    totalIVA,
    discountAmount,
    total
  };
};

export const createProductQuotation = async (
  formData: ProductQuotationFormData,
  userId: string,
  userName?: string,
  userPhotoURL?: string,
  organizationId?: string
): Promise<string> => {
  try {
    const quotationId = doc(collection(db, PRODUCT_QUOTATIONS_COLLECTION)).id;
    
    // Calculate items with IVA
    const itemsWithIVA = formData.items.map(item => ({
      ...item,
      subtotal: item.unitPrice * item.quantity,
      ivaAmount: calculateItemIVA(item),
      totalWithIVA: (item.unitPrice * item.quantity) + calculateItemIVA(item)
    }));

    // Calculate totals
    const { subtotalProducts, totalIVA, total } = calculateQuotationTotals(
      itemsWithIVA,
      formData.discount || 0,
      formData.discountType || 'percentage',
      formData.logistica || 0
    );
    
    const quotation: any = {
      id: quotationId,
      clientName: formData.clientName,
      clientEmail: formData.clientEmail || '',
      clientPhone: formData.clientPhone || '',
      clientDocument: formData.clientDocument || '',
      clientAddress: formData.clientAddress || '',
      items: itemsWithIVA,
      subtotalProducts,
      totalIVA,
      discount: formData.discount || 0,
      discountType: formData.discountType || 'percentage',
      logistica: formData.logistica || 0,
      total,
      status: formData.status,
      notes: formData.notes || '',
      createdBy: userId,
      createdByName: userName || '',
      createdByPhotoURL: userPhotoURL || '',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    
    // Only add organizationId if it exists
    if (organizationId) {
      quotation.organizationId = organizationId;
    }
    
    await setDoc(doc(db, PRODUCT_QUOTATIONS_COLLECTION, quotationId), quotation);
    
    // Log de creación
    if (organizationId) {
      await logAction(
        LogAction.CREATE,
        LogEntity.COTIZACION_PRODUCTO,
        `Cotización de productos creada: ${formData.clientName}`,
        {
          userId,
          userEmail: userName,
          entityId: quotationId,
          organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: formData.clientName,
            clientDocument: formData.clientDocument,
            total,
            status: formData.status,
            itemsCount: formData.items.length,
          },
        }
      );
    }
    
    return quotationId;
  } catch (error: any) {
    console.error('Error creating product quotation:', error);
    throw new Error(error.message || 'Error al crear la cotización de productos');
  }
};

export const updateProductQuotation = async (
  quotationId: string,
  formData: ProductQuotationFormData,
  updatedBy: string,
  userName?: string,
  userPhotoURL?: string
): Promise<void> => {
  try {
    console.log('🔧 updateProductQuotation llamado con:');
    console.log('- quotationId:', quotationId);
    console.log('- updatedBy:', updatedBy);
    console.log('- userName:', userName);
    console.log('- userPhotoURL:', userPhotoURL);
    
    const quotationRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }

    const existingQuotation = quotationSnap.data() as ProductQuotation;

    // Calculate items with IVA
    const itemsWithIVA = formData.items.map(item => ({
      ...item,
      subtotal: item.unitPrice * item.quantity,
      ivaAmount: calculateItemIVA(item),
      totalWithIVA: (item.unitPrice * item.quantity) + calculateItemIVA(item)
    }));

    // Calculate totals
    const { subtotalProducts, totalIVA, total } = calculateQuotationTotals(
      itemsWithIVA,
      formData.discount || 0,
      formData.discountType || 'percentage',
      formData.logistica || 0
    );
    
    const updates: any = {
      clientName: formData.clientName,
      clientEmail: formData.clientEmail || '',
      clientPhone: formData.clientPhone || '',
      clientDocument: formData.clientDocument || '',
      clientAddress: formData.clientAddress || '',
      items: itemsWithIVA,
      subtotalProducts,
      totalIVA,
      discount: formData.discount || 0,
      discountType: formData.discountType || 'percentage',
      logistica: formData.logistica || 0,
      total,
      status: formData.status,
      notes: formData.notes || '',
      updatedAt: Timestamp.now(),
      updatedBy,
      updatedByName: userName || '',
      updatedByPhotoURL: userPhotoURL || '',
      // Preserve original creator info (NEVER overwrite)
      createdBy: existingQuotation.createdBy,
      createdByName: existingQuotation.createdByName || existingQuotation.createdBy || '',
      createdByPhotoURL: existingQuotation.createdByPhotoURL || ''
    };
    
    console.log('📝 Datos que se guardarán:');
    console.log('- updatedBy:', updates.updatedBy);
    console.log('- updatedByName:', updates.updatedByName);
    console.log('- createdBy:', updates.createdBy);
    console.log('- createdByName:', updates.createdByName);
    
    await updateDoc(quotationRef, updates);
    
    // Log de actualización
    if (existingQuotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_PRODUCTO,
        `Cotización de productos actualizada: ${formData.clientName}`,
        {
          userId: existingQuotation.createdBy,
          userEmail: userName,
          entityId: quotationId,
          organizationId: existingQuotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: formData.clientName,
            clientDocument: formData.clientDocument,
            total,
            status: formData.status,
            itemsCount: formData.items.length,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error updating product quotation:', error);
    throw new Error('Error al actualizar la cotización de productos');
  }
};

export const getProductQuotations = async (
  organizationId: string,
  options: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}
): Promise<{
  quotations: ProductQuotation[];
  total: number;
  hasMore: boolean;
}> => {
  try {
    const { page = 1, limit: limitCount = 20, status, search, startDate, endDate } = options;
    
    // Construir la consulta base
    let q = query(
      collection(db, PRODUCT_QUOTATIONS_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('createdAt', 'desc')
    );
    
    // Agregar filtro de estado si se especifica
    if (status && status !== 'todos') {
      q = query(q, where('status', '==', status));
    }
    
    // Agregar filtro de búsqueda si se especifica
    if (search) {
      q = query(q, where('clientName', '>=', search));
      q = query(q, where('clientName', '<=', search + '\uf8ff'));
    }
    
    // Agregar filtro de fecha de inicio si se especifica
    if (startDate) {
      q = query(q, where('createdAt', '>=', Timestamp.fromDate(startDate)));
    }
    
    // Agregar filtro de fecha de fin si se especifica
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      q = query(q, where('createdAt', '<=', Timestamp.fromDate(endOfDay)));
    }
    
    // Primero obtener el total de documentos que coinciden
    const countQuery = q;
    const countSnapshot = await getDocs(countQuery);
    const total = countSnapshot.docs.length;
    
    // Calcular offset para paginación
    // const offset = (page - 1) * limit; // No se usa, eliminado
    
    // Aplicar paginación (limit + startAfter para paginación real)
    if (page > 1) {
      // Obtener el último documento de la página anterior para usar como referencia
      const offset = (page - 1) * limitCount;
      const prevPageQuery = query(q, limit(offset));
      const prevPageSnapshot = await getDocs(prevPageQuery);
      if (prevPageSnapshot.docs.length > 0) {
        const lastVisible = prevPageSnapshot.docs[prevPageSnapshot.docs.length - 1];
        q = query(q, startAfter(lastVisible), limit(limitCount));
      } else {
        q = query(q, limit(limitCount));
      }
    } else {
      q = query(q, limit(limitCount));
    }
    
    const querySnapshot = await getDocs(q);
    const quotations = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ProductQuotation));
    
    // Calcular si hay más páginas
    const hasMore = (page * limitCount) < total;
    
    return {
      quotations,
      total,
      hasMore
    };
  } catch (error) {
    console.error('Error getting product quotations:', error);
    throw new Error('Error al obtener las cotizaciones de productos');
  }
};

export const getProductQuotationById = async (id: string): Promise<ProductQuotation | null> => {
  try {
    const docRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as ProductQuotation;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting product quotation:', error);
    throw new Error('Error al obtener la cotización de productos');
  }
};

export const deleteProductQuotation = async (
  id: string, 
  userId?: string,
  userName?: string
): Promise<void> => {
  try {
    // Obtener la cotización antes de eliminarla para el log
    const quotationRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, id);
    const quotationSnap = await getDoc(quotationRef);
    
    let quotationData: ProductQuotation | null = null;
    if (quotationSnap.exists()) {
      quotationData = quotationSnap.data() as ProductQuotation;
    }
    
    await deleteDoc(quotationRef);
    
    // Log de eliminación
    if (quotationData && quotationData.organizationId) {
      await logAction(
        LogAction.DELETE,
        LogEntity.COTIZACION_PRODUCTO,
        `Cotización de productos eliminada: ${quotationData.clientName}`,
        {
          userId: userId || quotationData.createdBy,
          userEmail: userName,
          entityId: id,
          organizationId: quotationData.organizationId,
          metadata: {
            quotationId: id,
            clientName: quotationData.clientName,
            ...(quotationData.clientDocument && { clientDocument: quotationData.clientDocument }),
            total: quotationData.total,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error deleting product quotation:', error);
    throw new Error('Error al eliminar la cotización de productos');
  }
};

export const approveProductQuotation = async (
  quotationId: string,
  approvedBy: string,
  approvedByName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }

    await updateDoc(quotationRef, {
      status: 'aprobada',
      approvedBy,
      approvedByName,
      approvedAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error approving product quotation:', error);
    throw new Error('Error al aprobar la cotización de productos');
  }
};

export const markProductQuotationAsSold = async (
  quotationId: string,
  soldBy: string,
  soldByName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }

    const quotation = quotationSnap.data() as ProductQuotation;
    
    if (quotation.status !== 'finalizada') {
      throw new Error('Solo se pueden marcar como vendidas las cotizaciones con estado "finalizada"');
    }

    await updateDoc(quotationRef, {
      status: 'vendido',
      soldBy,
      soldByName,
      soldAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    
    // Log de venta
    if (quotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_PRODUCTO,
        `Cotización de productos marcada como vendida: ${quotation.clientName}`,
        {
          userId: soldBy,
          userEmail: soldByName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            total: quotation.total,
            action: 'sold',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error marking product quotation as sold:', error);
    throw new Error('Error al marcar la cotización de productos como vendida');
  }
};

export const revertSoldProductQuotation = async (
  quotationId: string,
  userId?: string,
  userName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, PRODUCT_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }

    const quotation = quotationSnap.data() as ProductQuotation;
    
    if (quotation.status !== 'vendido' && quotation.status !== 'finalizada') {
      throw new Error('Solo se pueden devolver cotizaciones con estado "vendido" o "finalizada"');
    }

    await updateDoc(quotationRef, {
      status: 'sin_terminar',
      updatedAt: Timestamp.now(),
      // Clear sold fields when reverting
      soldBy: null,
      soldByName: null,
      soldAt: null,
    });
    
    // Log de devolución a "sin terminar"
    if (quotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_PRODUCTO,
        `Cotización de productos devuelta a borrador desde vendido: ${quotation.clientName}`,
        {
          userId: userId || quotation.createdBy,
          userEmail: userName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            total: quotation.total,
            action: 'reverted_from_sold',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error reverting sold product quotation:', error);
    throw new Error('Error al devolver la cotización de productos a borrador');
  }
};
