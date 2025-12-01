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
} from 'firebase/firestore';

// Interfaces basadas en la estructura real de Firebase
export interface Cotizacion {
  id: string;
  nombreCliente: string;
  emailCliente: string;
  telefonoCliente?: string;
  documento?: string;
  tipoPersona?: string;
  tipoLugar?: string;
  estado: 'pendiente' | 'en_revision' | 'terminado';
  origen: string;
  idOrganizacion: string;
  modoDemo: boolean;
  recomendacion?: string;
  pdfFactura?: string; // URL del PDF de la factura
  
  // Datos de la factura
  datosFactura?: {
    nombreCliente: string;
    direccion: string;
    costoTotal: number;
    valorEnergia: number;
    consumoKwh: number;
    periodo: string;
    alumbradoPublico: number;
  };
  
  // Metadata del archivo
  metadata?: {
    tipo: string;
    archivo: string;
    tamano: number;
    caracteresExtraidos: number;
  };
  
  // Cotización calculada
  cotizacion?: {
    modoCalculo: string;
    tipoSistema: string;
    potenciaRecomendada: number;
    potenciaRecomendadaTexto: string;
    notas?: string[];
    
    datosTecnicos?: {
      horasSolaresPico: number;
      consumoMensual: number;
      consumoDiario: number;
      formulaCalculo: string;
    };
    
    costos?: {
      subtotal: number;
      total: number;
      iva: number;
      precioPorKw: number;
      formula: string;
      rangoMin: number;
      rangoMax: number;
    };
    
    ahorros?: {
      ahorroMensual: number;
      ahorroAnual: number;
      nuevaFacturaMensual: number;
      reduccionEnergia: string;
      retornoInversion: string;
      retornoInversionTexto: string;
      notaImportante?: string;
      facturaActual?: {
        total: number;
        valorEnergia: number;
        alumbradoPublico: number;
      };
    };
    
    proyecciones?: {
      [key: string]: {
        costoConPaneles: number;
        costoSinPaneles: number;
        ahorro: number;
        recuperacionInversion: number;
      };
    };
  };
  
  // Fechas
  creadoEn?: any;
  actualizadoEn?: any;
  updatedAt?: any;
  
  [key: string]: any;
}

/**
 * Obtiene TODAS las cotizaciones ordenadas por fecha DESC
 */
export async function getCotizaciones(): Promise<Cotizacion[]> {
  try {
    console.log('🔍 Obteniendo todas las cotizaciones...');
    console.log('🔥 Firebase DB:', db);
    
    // Intentar sin orderBy primero para ver si hay problema con el índice
    const colRef = collection(db, 'cotizaciones');
    console.log('📁 Colección:', colRef);
    
    const querySnapshot = await getDocs(colRef);
    console.log('📊 Total cotizaciones encontradas:', querySnapshot.size);
    
    if (querySnapshot.empty) {
      console.warn('⚠️ La colección "cotizaciones" está vacía o no existe');
      return [];
    }
    
    // Mostrar todas las cotizaciones para debug
    querySnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`📄 Cotización ${index + 1} - ID: ${doc.id}`);
      console.log('📋 JSON completo:', JSON.stringify(data, null, 2));
      console.log('🔍 Objeto completo:', data);
      console.log('-----------------------------------');
    });
    
    const cotizaciones = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Cotizacion));
    
    // Ordenar manualmente por fecha (soporta múltiples formatos)
    cotizaciones.sort((a, b) => {
      let timeA = 0;
      let timeB = 0;
      
      // Obtener timestamp A
      if (a.createdAt?.toMillis) {
        timeA = a.createdAt.toMillis();
      } else if (a.createdAt?.seconds) {
        timeA = a.createdAt.seconds * 1000;
      } else if (a.createdAt) {
        timeA = new Date(a.createdAt).getTime();
      }
      
      // Obtener timestamp B
      if (b.createdAt?.toMillis) {
        timeB = b.createdAt.toMillis();
      } else if (b.createdAt?.seconds) {
        timeB = b.createdAt.seconds * 1000;
      } else if (b.createdAt) {
        timeB = new Date(b.createdAt).getTime();
      }
      
      return timeB - timeA; // DESC (más reciente primero)
    });
    
    console.log('✅ Cotizaciones procesadas:', cotizaciones.length);
    
    return cotizaciones;
  } catch (error) {
    console.error('❌ Error al obtener cotizaciones:', error);
    console.error('❌ Error completo:', JSON.stringify(error, null, 2));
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
export function isToday(timestamp: Timestamp | undefined): boolean {
  if (!timestamp || !timestamp.toDate) {
    return false;
  }
  
  try {
    const today = new Date();
    const date = timestamp.toDate();
    
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  } catch (error) {
    console.warn('Error al verificar fecha:', error);
    return false;
  }
}

/**
 * Formatea un número como moneda colombiana
 */
export function formatCurrency(value: number | undefined): string {
  if (!value) return '$0';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Genera URL de WhatsApp con mensaje predefinido
 */
export function getWhatsAppUrl(telefono: string, nombreCliente: string, cotizacionId: string): string {
  const telefonoLimpio = telefono.replace(/\D/g, ''); // Solo números
  const mensaje = `Hola ${nombreCliente}, te contacto sobre tu cotización solar #${cotizacionId.slice(0, 8)}. ¿En qué puedo ayudarte?`;
  return `https://wa.me/57${telefonoLimpio}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * Formatea la fecha de una cotización
 */
export function formatCotizacionDate(timestamp: Timestamp | undefined | any): string {
  if (!timestamp) {
    return 'Sin fecha';
  }
  
  try {
    // Si es un Timestamp de Firestore
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      const date = timestamp.toDate();
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    
    // Si es un objeto con seconds (formato Firestore serializado)
    if (timestamp.seconds) {
      const date = new Date(timestamp.seconds * 1000);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    
    // Si es una fecha normal
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    
    return 'Fecha inválida';
  } catch (error) {
    console.warn('Error al formatear fecha:', error);
    return 'Error en fecha';
  }
}
