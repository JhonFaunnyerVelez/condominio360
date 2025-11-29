// src/services/dataService.ts
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

/**
 * Tipos para las entidades de datos
 */
export interface Lead {
  id: string;
  type: 'lead';
  nombre: string;
  email: string;
  telefono?: string;
  mensaje?: string;
  estado: string;
  createdAt: Timestamp;
  organizationId: string;
}

export interface Quote {
  id: string;
  type: 'quote';
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  potenciaRequerida?: number;
  tipoInstalacion?: string;
  presupuesto?: number;
  estado: string;
  createdAt: Timestamp;
  organizationId: string;
}

export type LeadOrQuote = Lead | Quote;

/**
 * Función principal que obtiene todos los leads y cotizaciones
 * de una organización específica y los combina en un único arreglo
 * 
 * @param organizationId - ID de la organización para filtrar los datos
 * @returns Array combinado de leads y cotizaciones ordenados por fecha descendente
 */
export async function getAllLeadsAndQuotes(organizationId: string): Promise<LeadOrQuote[]> {
  try {
    console.log('🔍 Obteniendo datos para organizationId:', organizationId);
    
    // 📥 Query 1: Obtener solicitudes de contacto (leads)
    const leadsRef = collection(db, 'solicitudesContacto');
    const leadsQuery = query(
      leadsRef,
      where('organizationId', '==', organizationId),
      orderBy('createdAt', 'desc')
    );
    
    const leadsSnapshot = await getDocs(leadsQuery);
    const leads: Lead[] = leadsSnapshot.docs.map(doc => ({
      id: doc.id,
      type: 'lead',
      ...doc.data(),
    } as Lead));
    
    console.log('✅ Leads obtenidos:', leads.length);
    
    // 📥 Query 2: Obtener cotizaciones (quotes)
    const quotesRef = collection(db, 'cotizaciones');
    const quotesQuery = query(
      quotesRef,
      where('organizationId', '==', organizationId),
      orderBy('createdAt', 'desc')
    );
    
    const quotesSnapshot = await getDocs(quotesQuery);
    const quotes: Quote[] = quotesSnapshot.docs.map(doc => ({
      id: doc.id,
      type: 'quote',
      ...doc.data(),
    } as Quote));
    
    console.log('✅ Cotizaciones obtenidas:', quotes.length);
    
    // 🔄 Combinar ambos arreglos y ordenar por createdAt descendente
    const leadsAndQuotes: LeadOrQuote[] = [...leads, ...quotes];
    leadsAndQuotes.sort((a, b) => {
      const timeA = a.createdAt?.toMillis() || 0;
      const timeB = b.createdAt?.toMillis() || 0;
      return timeB - timeA; // Descendente (más reciente primero)
    });
    
    console.log('✅ Total de registros combinados:', leadsAndQuotes.length);
    
    return leadsAndQuotes;
  } catch (error) {
    console.error('❌ Error al obtener leads y cotizaciones:', error);
    throw error;
  }
}

/**
 * Función auxiliar para formatear la fecha
 */
export function formatDate(timestamp: Timestamp | undefined): string {
  if (!timestamp) return 'Sin fecha';
  
  const date = timestamp.toDate();
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Función auxiliar para obtener el nombre del cliente
 */
export function getClientName(item: LeadOrQuote): string {
  if (item.type === 'lead') {
    return item.nombre;
  } else {
    return item.clienteNombre;
  }
}

/**
 * Función auxiliar para obtener el email del cliente
 */
export function getClientEmail(item: LeadOrQuote): string {
  if (item.type === 'lead') {
    return item.email;
  } else {
    return item.clienteEmail;
  }
}
