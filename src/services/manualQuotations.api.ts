import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  onSnapshot,
  where,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ManualQuotation, ManualQuotationFormData } from '../types/manualQuotation';
import { logAction } from './logService';
import { LogAction, LogEntity } from '../types/log';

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
      createdByName: userName,
      createdByPhotoURL: userPhotoURL,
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
    
    // Log de creación
    if (organizationId) {
      await logAction(
        LogAction.CREATE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual creada: ${formData.clientName} - ${formData.systemType}`,
        {
          userId,
          userEmail: userName,
          entityId: quotationId,
          organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: formData.clientName,
            clientDocument: formData.clientDocument,
            systemType: formData.systemType,
            total,
            status: formData.status,
          },
        }
      );
    }
    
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
    
    // Log de aprobación
    if (quotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual aprobada: ${quotation.clientName}`,
        {
          userId: approvedBy,
          userEmail: approvedByName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            systemType: quotation.systemType,
            total: quotation.total,
            action: 'approved',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error approving manual quotation:', error);
    throw error;
  }
};

export const terminateManualQuotation = async (
  quotationId: string,
  userId?: string,
  userName?: string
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
    
    // Log de devolución a "sin terminar"
    if (quotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual devuelta a borrador: ${quotation.clientName}`,
        {
          userId: userId || quotation.createdBy,
          userEmail: userName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            systemType: quotation.systemType,
            total: quotation.total,
            action: 'terminated',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error terminating manual quotation:', error);
    throw error;
  }
};

export const markManualQuotationAsSold = async (
  quotationId: string,
  soldBy: string,
  soldByName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('La cotización no existe');
    }

    const quotation = quotationSnap.data() as ManualQuotation;
    
    if (quotation.status !== 'aprobada') {
      throw new Error('Solo se pueden marcar como vendidas las cotizaciones con estado "aprobada"');
    }

    await updateDoc(quotationRef, {
      status: 'vendido',
      soldBy,
      soldByName,
      soldAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    
    // Log de venta
    if (quotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual marcada como vendida: ${quotation.clientName}`,
        {
          userId: soldBy,
          userEmail: soldByName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            systemType: quotation.systemType,
            total: quotation.total,
            action: 'sold',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error marking manual quotation as sold:', error);
    throw error;
  }
};

export const revertSoldManualQuotation = async (
  quotationId: string,
  userId?: string,
  userName?: string
): Promise<void> => {
  try {
    const quotationRef = doc(db, MANUAL_QUOTATIONS_COLLECTION, quotationId);
    const quotationSnap = await getDoc(quotationRef);
    
    if (!quotationSnap.exists()) {
      throw new Error('La cotización no existe');
    }

    const quotation = quotationSnap.data() as ManualQuotation;
    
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
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual devuelta a borrador desde vendido: ${quotation.clientName}`,
        {
          userId: userId || quotation.createdBy,
          userEmail: userName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            systemType: quotation.systemType,
            total: quotation.total,
            action: 'reverted_from_sold',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error reverting sold manual quotation:', error);
    throw error;
  }
};

export const updateManualQuotation = async (
  quotationId: string,
  formData: ManualQuotationFormData,
  updatedBy: string,
  userName?: string,
  userPhotoURL?: string
): Promise<void> => {
  try {
    console.log('🔧 updateManualQuotation llamado con:');
    console.log('- quotationId:', quotationId);
    console.log('- updatedBy:', updatedBy);
    console.log('- userName:', userName);
    console.log('- userPhotoURL:', userPhotoURL);
    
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
    
    // Add updatedBy field
    updatedQuotation.updatedBy = updatedBy;
    
    // Update or preserve updatedBy info
    if (userName) {
      updatedQuotation.updatedByName = userName;
    }
    
    // Add updatedBy photo
    if (userPhotoURL !== undefined && userPhotoURL !== '') {
      updatedQuotation.updatedByPhotoURL = userPhotoURL;
    }
    
    // Preserve original creator info (NEVER overwrite)
    updatedQuotation.createdBy = existingQuotation.createdBy;
    
    if (existingQuotation.createdByName) {
      updatedQuotation.createdByName = existingQuotation.createdByName;
    }
    
    // Preserve original creator photo (NEVER overwrite)
    if (existingQuotation.createdByPhotoURL) {
      updatedQuotation.createdByPhotoURL = existingQuotation.createdByPhotoURL;
    }
    
    if (existingQuotation.organizationId) {
      updatedQuotation.organizationId = existingQuotation.organizationId;
    }
    
    console.log('📝 Datos que se guardarán (manual):');
    console.log('- updatedBy:', updatedQuotation.updatedBy);
    console.log('- updatedByName:', updatedQuotation.updatedByName);
    console.log('- createdBy:', updatedQuotation.createdBy);
    console.log('- createdByName:', updatedQuotation.createdByName);
    
    await setDoc(quotationRef, updatedQuotation);
    
    // Log de actualización
    if (existingQuotation.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual actualizada: ${formData.clientName} - ${formData.systemType}`,
        {
          userId: existingQuotation.createdBy,
          userEmail: userName,
          entityId: quotationId,
          organizationId: existingQuotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: formData.clientName,
            clientDocument: formData.clientDocument,
            systemType: formData.systemType,
            total,
            status: formData.status,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error updating manual quotation:', error);
    throw new Error('Error al actualizar la cotización manual');
  }
};

export const deleteManualQuotation = async (
  quotationId: string, 
  userId: string, 
  userName?: string,
  userRole?: string
): Promise<void> => {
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
    
    // Log de eliminación
    if (quotation.organizationId) {
      await logAction(
        LogAction.DELETE,
        LogEntity.COTIZACION_MANUAL,
        `Cotización manual eliminada: ${quotation.clientName}`,
        {
          userId,
          userEmail: userName,
          entityId: quotationId,
          organizationId: quotation.organizationId,
          metadata: {
            quotationId: quotationId,
            clientName: quotation.clientName,
            ...(quotation.clientDocument && { clientDocument: quotation.clientDocument }),
            systemType: quotation.systemType,
            deletedBy: isAdmin ? 'admin' : 'owner',
          },
        }
      );
    }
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

export const getManualQuotations = async (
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
  quotations: ManualQuotation[];
  total: number;
  hasMore: boolean;
}> => {
  try {
    const { page = 1, limit: limitCount = 20, status, search, startDate, endDate } = options;
    
    // Construir la consulta base
    let q = query(
      collection(db, MANUAL_QUOTATIONS_COLLECTION),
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
    const quotations = querySnapshot.docs.map(doc => doc.data() as ManualQuotation);
    
    // Calcular si hay más páginas
    const hasMore = (page * limitCount) < total;
    
    return {
      quotations,
      total,
      hasMore
    };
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
