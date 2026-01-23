// src/services/logService.ts
import { collection, addDoc, Timestamp, query, orderBy, limit, where, getDocs, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { CreateLogInput, SystemLog } from '../types/log';

const LOGS_COLLECTION = 'systemLogs';

/**
 * Crea un nuevo registro de log en el sistema
 * @param input - Datos del log a crear
 * @returns Promise con el ID del log creado
 */
export async function createLog(input: CreateLogInput): Promise<string> {
  try {
    const logData: Omit<SystemLog, 'id'> = {
      timestamp: Timestamp.now(),
      userId: input.userId,
      userEmail: input.userEmail,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      description: input.description,
      organizationId: input.organizationId,
      metadata: input.metadata,
    };

    const docRef = await addDoc(collection(db, LOGS_COLLECTION), logData);

    console.log(`✅ Log creado: ${input.action} - ${input.entity} - ${input.description}`);
    
    return docRef.id;
  } catch (error) {
    console.error('❌ Error al crear log:', error);
    // No lanzamos el error para no interrumpir la operación principal
    return '';
  }
}

/**
 * Función auxiliar para crear logs de forma más sencilla
 * Obtiene automáticamente el organizationId del contexto si está disponible
 */
export async function logAction(
  action: CreateLogInput['action'],
  entity: CreateLogInput['entity'],
  description: string,
  options: {
    userId?: string | null;
    userEmail?: string;
    entityId?: string | null;
    organizationId: string;
    metadata?: Record<string, any>;
  }
): Promise<void> {
  await createLog({
    action,
    entity,
    description,
    userId: options.userId || null,
    userEmail: options.userEmail,
    entityId: options.entityId || null,
    organizationId: options.organizationId,
    metadata: options.metadata,
  });
}

/**
 * Obtiene los logs recientes de una organización con filtros aplicados en la base de datos
 * @param organizationId - ID de la organización
 * @param options - Opciones de filtrado
 * @returns Promise con array de logs ordenados por fecha descendente
 */
export async function getRecentLogs(
  organizationId: string,
  options: {
    limitCount?: number;
    userId?: string;
    userEmail?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}
): Promise<SystemLog[]> {
  try {
    const { limitCount = 50, userId, userEmail, action, startDate, endDate } = options;
    
    console.log('=== DEBUG LOG SERVICE ===');
    console.log('1. Parámetros recibidos:', { limitCount, userId, userEmail, action, startDate, endDate });
    
    // Construir la consulta base
    let q = query(
      collection(db, LOGS_COLLECTION),
      where('organizationId', '==', organizationId)
    );
    
    // Agregar filtro de usuario si se especifica
    if (userId && userId !== 'all') {
      q = query(q, where('userId', '==', userId));
      console.log('2. Aplicando filtro userId:', userId);
    }
    
    // Agregar filtro de email si se especifica (prioridad sobre userId)
    if (userEmail && userEmail !== 'all') {
      q = query(q, where('userEmail', '==', userEmail));
      console.log('2. Aplicando filtro userEmail:', userEmail);
    }
    
    // Agregar filtro de acción si se especifica
    if (action && action !== 'all') {
      q = query(q, where('action', '==', action));
      console.log('2. Aplicando filtro action:', action);
    }
    
    console.log('3. Consulta Firestore construida');
    console.log('========================');
    
    // Agregar filtro de fecha de inicio si se especifica
    if (startDate) {
      q = query(q, where('timestamp', '>=', Timestamp.fromDate(startDate)));
    }
    
    // Agregar filtro de fecha de fin si se especifica
    if (endDate) {
      // Incluir todo el día de la fecha de fin
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      q = query(q, where('timestamp', '<=', Timestamp.fromDate(endOfDay)));
    }
    
    // Ordenar y limitar
    q = query(q, orderBy('timestamp', 'desc'), limit(limitCount));

    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as SystemLog));
  } catch (error) {
    console.error('❌ Error al obtener logs:', error);
    return [];
  }
}

/**
 * Elimina logs de una organización según los filtros aplicados
 * @param organizationId - ID de la organización
 * @param options - Opciones de filtrado para eliminar
 * @returns Promise con el número de logs eliminados
 */
export async function deleteLogs(
  organizationId: string,
  options: {
    userId?: string;
    userEmail?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}
): Promise<number> {
  try {
    const { userId, userEmail, action, startDate, endDate } = options;
    
    // Construir la consulta base para obtener los logs a eliminar
    let q = query(
      collection(db, LOGS_COLLECTION),
      where('organizationId', '==', organizationId)
    );
    
    // Agregar filtro de usuario si se especifica
    if (userId && userId !== 'all') {
      q = query(q, where('userId', '==', userId));
    }
    
    // Agregar filtro de email si se especifica (prioridad sobre userId)
    if (userEmail && userEmail !== 'all') {
      q = query(q, where('userEmail', '==', userEmail));
    }
    
    // Agregar filtro de acción si se especifica
    if (action && action !== 'all') {
      q = query(q, where('action', '==', action));
    }
    
    // Agregar filtro de fecha de inicio si se especifica
    if (startDate) {
      q = query(q, where('timestamp', '>=', Timestamp.fromDate(startDate)));
    }
    
    // Agregar filtro de fecha de fin si se especifica
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      q = query(q, where('timestamp', '<=', Timestamp.fromDate(endOfDay)));
    }
    
    // Obtener los documentos a eliminar
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return 0;
    }
    
    // Crear un batch para eliminar múltiples documentos
    const batch = writeBatch(db);
    
    querySnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    // Ejecutar el batch
    await batch.commit();
    
    console.log(`✅ ${querySnapshot.size} logs eliminados de la organización ${organizationId}`);
    
    return querySnapshot.size;
  } catch (error) {
    console.error('❌ Error al eliminar logs:', error);
    throw error;
  }
}
