// src/services/cotizacionesService.ts
import { db } from '../lib/firebase';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  onSnapshot,
} from 'firebase/firestore';
import type { Cotizacion } from '../types/cotizacion';

/**
 * Obtiene todas las cotizaciones
 */
export async function getCotizaciones(): Promise<Cotizacion[]> {
  try {
    console.log('📁 Obteniendo cotizaciones...');
    const colRef = collection(db, 'cotizaciones');
    const querySnapshot = await getDocs(colRef);
    
    console.log('📊 Total cotizaciones encontradas:', querySnapshot.size);
    
    if (querySnapshot.empty) {
      console.log('⚠️ No se encontraron cotizaciones');
      return [];
    }

    const cotizaciones: Cotizacion[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      cotizaciones.push({
        id: doc.id,
        ...data,
      } as Cotizacion);
    });
    
    console.log('✅ Cotizaciones cargadas:', cotizaciones.length);
    return cotizaciones;
  } catch (error) {
    console.error('❌ Error al obtener cotizaciones:', error);
    throw error;
  }
}

/**
 * Suscripción en tiempo real a las cotizaciones
 */
export function subscribeCotizaciones(
  onChange: (items: Cotizacion[]) => void,
  onError?: (error: any) => void
): () => void {
  const colRef = collection(db, 'cotizaciones');

  const unsubscribe = onSnapshot(
    colRef,
    (querySnapshot) => {
      const cotizaciones: Cotizacion[] = [];

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        cotizaciones.push({
          id: docSnap.id,
          ...data,
        } as Cotizacion);
      });

      onChange(cotizaciones);
    },
    (error) => {
      console.error('❌ Error en suscripción de cotizaciones:', error);
      if (onError) {
        onError(error);
      }
    }
  );

  return unsubscribe;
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
    
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
    } as Cotizacion;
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
  estado: 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada' | 'terminado'
): Promise<void> {
  try {
    const docRef = doc(db, 'cotizaciones', id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cotización no encontrada');
    }
    
    await updateDoc(docRef, {
      estado,
      actualizadoEn: Timestamp.now(),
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
 * Formatea un número como moneda colombiana
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(value);
}

/**
 * Verifica si una fecha es hoy
 */
export function isToday(date: any): boolean {
  if (!date) return false;
  
  try {
    let dateObj: Date;
    
    if (date.toDate) {
      dateObj = date.toDate();
    } else if (typeof date === 'string') {
      dateObj = new Date(date);
    } else {
      return false;
    }
    
    const today = new Date();
    return (
      dateObj.getDate() === today.getDate() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getFullYear() === today.getFullYear()
    );
  } catch {
    return false;
  }
}

/**
 * Genera URL de WhatsApp con mensaje predefinido
 */
export function getWhatsAppUrl(telefono: string, mensaje: string): string {
  const telefonoLimpio = telefono.replace(/\D/g, '');
  const mensajeCodificado = encodeURIComponent(mensaje);
  return `https://wa.me/${telefonoLimpio}?text=${mensajeCodificado}`;
}
