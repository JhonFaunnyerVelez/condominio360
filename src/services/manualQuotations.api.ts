import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
  onSnapshot,
  where,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ManualQuotation, ManualQuotationFormData } from '../types/manualQuotation';

const MANUAL_QUOTATIONS_COLLECTION = 'manualQuotations';

const generateQuotationId = (): string => {
  return doc(collection(db, MANUAL_QUOTATIONS_COLLECTION)).id;
};

export const createManualQuotation = async (
  formData: ManualQuotationFormData,
  userId: string,
  userName?: string,
  organizationId?: string,
  userPhotoURL?: string
): Promise<string> => {
  try {
    const quotationId = generateQuotationId();

    const panelCount = formData.items
      .filter(item =>
        item.productName.toLowerCase().includes('panel') ||
        item.productDescription.toLowerCase().includes('panel')
      )
      .reduce((sum, item) => sum + item.quantity, 0);

    const batteryCount = formData.items
      .filter(item => {
        if (item.categoryName) {
          const categories = item.categoryName.split(',').map(cat => cat.trim());
          return categories.some(cat => 
            cat.trim().toLowerCase() === 'bateria litio' || 
            cat.trim().toLowerCase() === 'bateria gel'
          );
        }
        return false;
      })
      .reduce((sum, item) => sum + item.quantity, 0);

    // Calculate storage data
    const kwhMaxPorBateria = 4.8;
    const kwhMaxAlDia = kwhMaxPorBateria * batteryCount;
    const kwhMaxAlMes = kwhMaxAlDia * 30;

    const defaultPotenciaKWh = formData.systemType === 'OFF_GRID' ? 11 : 10;
    const defaultVentaKWpBase = formData.systemType === 'ON_GRID'
      ? 3300000
      : (formData.systemType === 'OFF_GRID' ? 4500000 : 5500000);

    const potenciaKWh = formData.potenciaKWh ?? defaultPotenciaKWh;
    const ventaKWpBase = formData.ventaKWpBase ?? defaultVentaKWpBase;
    const ventaEnProyecto = potenciaKWh * ventaKWpBase;

    const tramite = formData.tramite ?? 0;
    const logistica = formData.logistica ?? 0;
    const manoDeObra = formData.manoDeObra ?? 0;
    const discount = formData.discount ?? 0;
    const discountType = formData.discountType ?? 'percentage';

    const itemsTotal = formData.items.reduce((sum, item) => sum + item.subtotal, 0);
    const subtotal = ventaEnProyecto + tramite + logistica + manoDeObra;
    const discountAmount = discountType === 'percentage' 
      ? subtotal * (discount / 100)
      : discount;
    const costBreakdownTotal = subtotal - discountAmount;
    const total = panelCount > 0 ? costBreakdownTotal : itemsTotal;
    
    const quotation: any = {
      id: quotationId,
      clientName: formData.clientName,
      systemType: formData.systemType,
      items: formData.items,
      total,
      status: formData.status,
      createdBy: userId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    
    // Only add optional fields if they're defined
    if (formData.clientEmail) {
      quotation.clientEmail = formData.clientEmail;
    }
    
    if (formData.clientPhone) {
      quotation.clientPhone = formData.clientPhone;
    }
    
    if (formData.clientDocument) {
      quotation.clientDocument = formData.clientDocument;
    }
    
    if (formData.clientAddress) {
      quotation.clientAddress = formData.clientAddress;
    }
    
    if (formData.notes) {
      quotation.notes = formData.notes;
    }
    
    if (formData.tramite !== undefined) {
      quotation.tramite = formData.tramite;
    }
    
    if (formData.logistica !== undefined) {
      quotation.logistica = formData.logistica;
    }
    
    if (formData.manoDeObra !== undefined) {
      quotation.manoDeObra = formData.manoDeObra;
    }
    
    if (formData.discount !== undefined) {
      quotation.discount = formData.discount;
    }
    
    if (formData.discountType !== undefined) {
      quotation.discountType = formData.discountType;
    }

    if (formData.systemCapacity) {
      quotation.systemCapacity = formData.systemCapacity;
    }
    
    // Generation data
    if (formData.kwpPerPanel !== undefined) {
      quotation.kwpPerPanel = formData.kwpPerPanel;
    }
    
    if (formData.horasDia !== undefined) {
      quotation.horasDia = formData.horasDia;
    }
    
    if (formData.ventaKWpBase !== undefined) {
      quotation.ventaKWpBase = formData.ventaKWpBase;
    }
    
    if (formData.potenciaKWh !== undefined) {
      quotation.potenciaKWh = formData.potenciaKWh;
    }
    
    // Save storage data - use formData values if provided, otherwise use calculated
    quotation.batteryCount = formData.batteryCount ?? batteryCount;
    quotation.kwhMaxPorBateria = formData.kwhMaxPorBateria ?? kwhMaxPorBateria;
    quotation.kwhMaxAlDia = formData.kwhMaxAlDia ?? kwhMaxAlDia;
    quotation.kwhMaxAlMes = formData.kwhMaxAlMes ?? kwhMaxAlMes;
    
    if (userName) {
      quotation.createdByName = userName;
    }
    
    // Always save photo URL (even if empty) to maintain consistency
    quotation.createdByPhotoURL = userPhotoURL || '';
    
    if (organizationId) {
      quotation.organizationId = organizationId;
    }
    
    await setDoc(doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId), quotation);
    
    return quotationId;
  } catch (error) {
    console.error('Error creating manual quotation:', error);
    throw new Error('Error al crear la cotización manual');
  }
};

export const approveManualQuotation = async (
  quotationId: string,
  approvedBy: string,
  approvedByName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('La cotización no existe');
    }

    const quotation = quotationSnap.data() as ManualQuotation;
    
    if (quotation.status !== 'finalizada') {
      throw new Error('Solo se pueden aprobar cotizaciones con estado "finalizada"');
    }

    await updateDoc(quotationRef, {
      status: 'aprobada',
      approvedBy,
      approvedByName,
      approvedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error approving manual quotation:', error);
    throw error;
  }
};

export const terminateManualQuotation = async (
  quotationId: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('La cotización no existe');
    }

    const quotation = quotationSnap.data() as ManualQuotation;
    
    if (quotation.status !== 'aprobada') {
      throw new Error('Solo se pueden devolver cotizaciones con estado "aprobada"');
    }

    await updateDoc(quotationRef, {
      status: 'sin_terminar',
      updatedAt: Timestamp.now(),
      // Clear approval fields when terminating
      approvedBy: null,
      approvedByName: null,
      approvedAt: null,
    });
  } catch (error) {
    console.error('Error terminating manual quotation:', error);
    throw error;
  }
};

export const updateManualQuotation = async (
  quotationId: string,
  formData: ManualQuotationFormData,
  userName?: string,
  userPhotoURL?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    const existingQuotation = quotationSnap.data() as ManualQuotation;

    const panelCount = formData.items
      .filter(item =>
        item.productName.toLowerCase().includes('panel') ||
        item.productDescription.toLowerCase().includes('panel')
      )
      .reduce((sum, item) => sum + item.quantity, 0);

    const batteryCount = formData.items
      .filter(item => {
        if (item.categoryName) {
          const categories = item.categoryName.split(',').map(cat => cat.trim());
          return categories.some(cat => 
            cat.trim().toLowerCase() === 'bateria litio' || 
            cat.trim().toLowerCase() === 'bateria gel'
          );
        }
        return false;
      })
      .reduce((sum, item) => sum + item.quantity, 0);

    // Calculate storage data
    const kwhMaxPorBateria = 4.8;
    const kwhMaxAlDia = kwhMaxPorBateria * batteryCount;
    const kwhMaxAlMes = kwhMaxAlDia * 30;

    const defaultPotenciaKWh = formData.systemType === 'OFF_GRID' ? 11 : 10;
    const defaultVentaKWpBase = formData.systemType === 'ON_GRID'
      ? 3300000
      : (formData.systemType === 'OFF_GRID' ? 4500000 : 5500000);

    const potenciaKWh = formData.potenciaKWh ?? defaultPotenciaKWh;
    const ventaKWpBase = formData.ventaKWpBase ?? defaultVentaKWpBase;
    const ventaEnProyecto = potenciaKWh * ventaKWpBase;

    const tramite = formData.tramite ?? 0;
    const logistica = formData.logistica ?? 0;
    const manoDeObra = formData.manoDeObra ?? 0;
    const discount = formData.discount ?? 0;
    const discountType = formData.discountType ?? 'percentage';

    const itemsTotal = formData.items.reduce((sum, item) => sum + item.subtotal, 0);
    const subtotal = ventaEnProyecto + tramite + logistica + manoDeObra;
    const discountAmount = discountType === 'percentage' 
      ? subtotal * (discount / 100)
      : discount;
    const costBreakdownTotal = subtotal - discountAmount;
    const total = panelCount > 0 ? costBreakdownTotal : itemsTotal;
    
    // Build updated quotation object without undefined fields
    const updatedQuotation: any = {
      id: existingQuotation.id,
      clientName: formData.clientName,
      systemType: formData.systemType,
      items: formData.items,
      total,
      status: formData.status,
      createdBy: existingQuotation.createdBy,
      createdAt: existingQuotation.createdAt,
      updatedAt: Timestamp.now(),
    };
    
    // Only add optional fields if they have values
    if (formData.clientEmail) {
      updatedQuotation.clientEmail = formData.clientEmail;
    }
    
    if (formData.clientPhone) {
      updatedQuotation.clientPhone = formData.clientPhone;
    }
    
    if (formData.clientDocument) {
      updatedQuotation.clientDocument = formData.clientDocument;
    }
    
    if (formData.clientAddress) {
      updatedQuotation.clientAddress = formData.clientAddress;
    }
    
    if (formData.notes) {
      updatedQuotation.notes = formData.notes;
    }
    
    if (formData.tramite !== undefined) {
      updatedQuotation.tramite = formData.tramite;
    }
    
    if (formData.logistica !== undefined) {
      updatedQuotation.logistica = formData.logistica;
    }
    
    if (formData.manoDeObra !== undefined) {
      updatedQuotation.manoDeObra = formData.manoDeObra;
    }
    
    if (formData.discount !== undefined) {
      updatedQuotation.discount = formData.discount;
    }
    
    if (formData.discountType !== undefined) {
      updatedQuotation.discountType = formData.discountType;
    }

    if (formData.systemCapacity) {
      updatedQuotation.systemCapacity = formData.systemCapacity;
    } else if (existingQuotation.systemCapacity) {
      updatedQuotation.systemCapacity = existingQuotation.systemCapacity;
    }
    
    // Generation data
    if (formData.kwpPerPanel !== undefined) {
      updatedQuotation.kwpPerPanel = formData.kwpPerPanel;
    }
    
    if (formData.horasDia !== undefined) {
      updatedQuotation.horasDia = formData.horasDia;
    }
    
    if (formData.ventaKWpBase !== undefined) {
      updatedQuotation.ventaKWpBase = formData.ventaKWpBase;
    }
    
    if (formData.potenciaKWh !== undefined) {
      updatedQuotation.potenciaKWh = formData.potenciaKWh;
    }
    
    // Save storage data - use formData values if provided, otherwise use calculated
    updatedQuotation.batteryCount = formData.batteryCount ?? batteryCount;
    updatedQuotation.kwhMaxPorBateria = formData.kwhMaxPorBateria ?? kwhMaxPorBateria;
    updatedQuotation.kwhMaxAlDia = formData.kwhMaxAlDia ?? kwhMaxAlDia;
    updatedQuotation.kwhMaxAlMes = formData.kwhMaxAlMes ?? kwhMaxAlMes;
    
    // Update or preserve creator info
    if (userName) {
      updatedQuotation.createdByName = userName;
    } else if (existingQuotation.createdByName) {
      updatedQuotation.createdByName = existingQuotation.createdByName;
    }
    
    // Update or preserve photo URL (even if empty to maintain consistency)
    if (userPhotoURL !== undefined) {
      updatedQuotation.createdByPhotoURL = userPhotoURL;
    } else if (existingQuotation.createdByPhotoURL) {
      updatedQuotation.createdByPhotoURL = existingQuotation.createdByPhotoURL;
    }
    
    if (existingQuotation.organizationId) {
      updatedQuotation.organizationId = existingQuotation.organizationId;
    }
    
    await setDoc(quotationRef, updatedQuotation);
  } catch (error) {
    console.error('Error updating manual quotation:', error);
    throw new Error('Error al actualizar la cotización manual');
  }
};

export const deleteManualQuotation = async (quotationId: string, userId: string, userRole?: string): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    const quotation = quotationSnap.data() as ManualQuotation;
    
    // Check if user is admin or the creator of the quotation
    const isAdmin = userRole === 'administrador';
    const isOwner = quotation.createdBy === userId;
    
    if (!isAdmin && !isOwner) {
      throw new Error('No tienes permisos para eliminar esta cotización');
    }
    
    await deleteDoc(quotationRef);
  } catch (error) {
    console.error('Error deleting manual quotation:', error);
    throw error;
  }
};

export const getManualQuotation = async (quotationId: string): Promise<ManualQuotation | null> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      return null;
    }
    
    return quotationSnap.data() as ManualQuotation;
  } catch (error) {
    console.error('Error getting manual quotation:', error);
    throw new Error('Error al obtener la cotización manual');
  }
};

export const getManualQuotations = async (): Promise<ManualQuotation[]> => {
  try {
    const quotationsRef = collection(db, MANUAL_QUOTATIONS_COLLECTION);
    const q = query(quotationsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => doc.data() as ManualQuotation);
  } catch (error) {
    console.error('Error getting manual quotations:', error);
    throw new Error('Error al obtener las cotizaciones manuales');
  }
};

export const subscribeToManualQuotations = (
  callback: (quotations: ManualQuotation[]) => void,
  statusFilter?: 'sin_terminar' | 'finalizada'
): (() => void) => {
  try {
    const quotationsRef = collection(db, MANUAL_QUOTATIONS_COLLECTION);
    
    const q = statusFilter
      ? query(
          quotationsRef,
          where('status', '==', statusFilter),
          orderBy('createdAt', 'desc')
        )
      : query(quotationsRef, orderBy('createdAt', 'desc'));
    
    return onSnapshot(
      q,
      (snapshot) => {
        const quotations = snapshot.docs.map(doc => doc.data() as ManualQuotation);
        callback(quotations);
      },
      (error) => {
        console.error('Error in manual quotations subscription:', error);
        callback([]);
      }
    );
  } catch (error) {
    console.error('Error subscribing to manual quotations:', error);
    return () => {};
  }
};
