// src/services/clientesService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Cliente, CreateClienteInput, UpdateClienteInput } from '../types/cliente';

const CLIENTES_COLLECTION = 'clientes';

/**
 * Obtiene todos los clientes de una organización
 */
export async function obtenerClientes(organizationId: string): Promise<Cliente[]> {
  try {
    const q = query(
      collection(db, CLIENTES_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('fechaCreacion', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Cliente[];
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    throw error;
  }
}

/**
 * Obtiene un cliente por ID
 */
export async function obtenerClientePorId(clienteId: string): Promise<Cliente | null> {
  try {
    const docRef = doc(db, CLIENTES_COLLECTION, clienteId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Cliente;
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    throw error;
  }
}

/**
 * Obtiene un cliente por cédula
 */
export async function obtenerClientePorCedula(
  cedula: string,
  organizationId: string
): Promise<Cliente | null> {
  try {
    const q = query(
      collection(db, CLIENTES_COLLECTION),
      where('organizationId', '==', organizationId),
      where('cedula', '==', cedula)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as Cliente;
  } catch (error) {
    console.error('Error al obtener cliente por cédula:', error);
    throw error;
  }
}

/**
 * Crea un nuevo cliente
 */
export async function crearCliente(
  data: CreateClienteInput,
  organizationId: string,
  creadoPor: string
): Promise<string> {
  try {
    // Verificar si ya existe un cliente con la misma cédula
    const clienteExistente = await obtenerClientePorCedula(data.cedula, organizationId);
    if (clienteExistente) {
      throw new Error('Ya existe un cliente con esta cédula');
    }
    
    // Generar un ID único para el cliente
    const clienteRef = doc(collection(db, CLIENTES_COLLECTION));
    const clienteId = clienteRef.id;
    
    const ahora = Timestamp.now();
    
    // Crear documento en Firestore
    const clienteData: Omit<Cliente, 'id'> = {
      nombre: data.nombre.trim(),
      apellido: data.apellido.trim(),
      apodo: data.apodo?.trim() || '',
      cedula: data.cedula.trim(),
      celular: data.celular.trim(),
      telefono: data.telefono?.trim() || '',
      email: data.email?.trim().toLowerCase() || '',
      ciudad: data.ciudad?.trim() || '',
      barrio: data.barrio?.trim() || '',
      direccion: data.direccion?.trim() || '',
      referencia: data.referencia?.trim() || '',
      telefonoReferencia: data.telefonoReferencia?.trim() || '',
      estado: data.estado || 'activo',
      fechaCreacion: ahora,
      fechaActualizacion: ahora,
      creadoPor,
      actualizadoPor: creadoPor,
      organizationId,
    };
    
    await setDoc(clienteRef, {
      ...clienteData,
      id: clienteId,
    });
    
    console.log('✅ Cliente creado:', {
      nombre: `${data.nombre} ${data.apellido}`,
      cedula: data.cedula,
      id: clienteId,
    });
    
    return clienteId;
  } catch (error) {
    console.error('Error al crear cliente:', error);
    throw error;
  }
}

/**
 * Actualiza un cliente existente
 */
export async function actualizarCliente(
  clienteId: string,
  data: UpdateClienteInput,
  actualizadoPor: string
): Promise<void> {
  try {
    const docRef = doc(db, CLIENTES_COLLECTION, clienteId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cliente no encontrado');
    }
    
    // Si se actualiza la cédula, verificar que no exista otro cliente con la misma
    if (data.cedula) {
      const clienteActual = docSnap.data() as Cliente;
      if (data.cedula !== clienteActual.cedula) {
        const clienteExistente = await obtenerClientePorCedula(
          data.cedula,
          clienteActual.organizationId
        );
        if (clienteExistente && clienteExistente.id !== clienteId) {
          throw new Error('Ya existe otro cliente con esta cédula');
        }
      }
    }
    
    const updateData: any = {
      fechaActualizacion: Timestamp.now(),
      actualizadoPor,
    };
    
    // Actualizar solo los campos proporcionados
    if (data.nombre !== undefined) updateData.nombre = data.nombre.trim();
    if (data.apellido !== undefined) updateData.apellido = data.apellido.trim();
    if (data.apodo !== undefined) updateData.apodo = data.apodo.trim();
    if (data.cedula !== undefined) updateData.cedula = data.cedula.trim();
    if (data.celular !== undefined) updateData.celular = data.celular.trim();
    if (data.telefono !== undefined) updateData.telefono = data.telefono.trim();
    if (data.email !== undefined) updateData.email = data.email.trim().toLowerCase();
    if (data.ciudad !== undefined) updateData.ciudad = data.ciudad.trim();
    if (data.barrio !== undefined) updateData.barrio = data.barrio.trim();
    if (data.direccion !== undefined) updateData.direccion = data.direccion.trim();
    if (data.referencia !== undefined) updateData.referencia = data.referencia.trim();
    if (data.telefonoReferencia !== undefined) updateData.telefonoReferencia = data.telefonoReferencia.trim();
    if (data.estado !== undefined) updateData.estado = data.estado;
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    throw error;
  }
}

/**
 * Elimina un cliente permanentemente
 */
export async function eliminarCliente(clienteId: string): Promise<void> {
  try {
    const docRef = doc(db, CLIENTES_COLLECTION, clienteId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    throw error;
  }
}

/**
 * Cambia el estado de un cliente (activo/inactivo)
 */
export async function cambiarEstadoCliente(
  clienteId: string,
  estado: 'activo' | 'inactivo',
  actualizadoPor: string
): Promise<void> {
  try {
    await actualizarCliente(clienteId, { estado }, actualizadoPor);
  } catch (error) {
    console.error('Error al cambiar estado del cliente:', error);
    throw error;
  }
}

