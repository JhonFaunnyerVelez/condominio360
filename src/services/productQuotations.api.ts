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
  Timestamp,
  setDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ProductQuotation, ProductQuotationFormData, ProductQuotationItem } from '../types/productQuotation';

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
    
    return quotationId;
  } catch (error: any) {
    console.error('Error creating product quotation:', error);
    throw new Error(error.message || 'Error al crear la cotización de productos');
  }
};

export const updateProductQuotation = async (
  quotationId: string,
  formData: ProductQuotationFormData,
  userName?: string,
  userPhotoURL?: string
): Promise<void> => {
  try {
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
      createdByName: userName || existingQuotation.createdByName || '',
      createdByPhotoURL: userPhotoURL || existingQuotation.createdByPhotoURL || ''
    };
    
    await updateDoc(quotationRef, updates);
  } catch (error) {
    console.error('Error updating product quotation:', error);
    throw new Error('Error al actualizar la cotización de productos');
  }
};

export const getProductQuotations = async (organizationId?: string): Promise<ProductQuotation[]> => {
  try {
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

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ProductQuotation));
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

export const deleteProductQuotation = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, PRODUCT_QUOTATIONS_COLLECTION, id));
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
