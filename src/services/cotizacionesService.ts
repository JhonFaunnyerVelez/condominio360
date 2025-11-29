// src/services/cotizacionesService.ts
import { db } from '../lib/firebase';
import {
  collection,
  query,
  orderBy,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';

export interface Cotizacion {
  id: string;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  clienteDireccion?: string;
  potenciaRequerida?: number;
  tipoInstalacion?: string;
  presupuesto?: number;
  descripcion?: string;
  estado: 'pendiente' | 'en_revision' | 'terminado';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  organizationId: string;
}

/**
 * Obtiene TODAS las cotizaciones ordenadas por fecha DESC
 */
export async function getCotizaciones(): Promise<Cotizacion[]> {
  try {
    console.log('🔍 Obteniendo todas las cotizaciones...');
    
    const q = query(
      collection(db, 'cotizaciones'),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    console.log('📊 Total cotizaciones encontradas:', querySnapshot.size);
    
    const cotizaciones = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Cotizacion));
    
    return cotizaciones;
  } catch (error) {
    console.error('❌ Error al obtener cotizaciones:', error);
    throw error;
  }
}

/**
 * Obtiene una cotización por ID
 */
export async function getCotizacionById(id: string): Promise<Cotizacion> {
  try {
    const docRef = doc(db, 'cotizaciones', id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    const data = { id: docSnap.id, ...docSnap.data() } as Cotizacion;
    
    return data;
  } catch (error) {
    console.error('Error al obtener cotización:', error);
    throw error;
  }
}

/**
 * Actualiza el estado de una cotización
 */
export async function updateCotizacionEstado(
  id: string,
  estado: 'pendiente' | 'en_revision' | 'terminado'
): Promise<void> {
  try {
    const docRef = doc(db, 'cotizaciones', id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    await updateDoc(docRef, {
      estado,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    throw error;
  }
}

/**
 * Elimina una cotización
 */
export async function deleteCotizacion(id: string): Promise<void> {
  try {
    const docRef = doc(db, 'cotizaciones', id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error al eliminar cotización:', error);
    throw error;
  }
}

/**
 * Verifica si una cotización es de hoy
 */
export function isToday(timestamp: Timestamp): boolean {
  const today = new Date();
  const date = timestamp.toDate();
  
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Formatea la fecha de una cotización
 */
export function formatCotizacionDate(timestamp: Timestamp): string {
  const date = timestamp.toDate();
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
