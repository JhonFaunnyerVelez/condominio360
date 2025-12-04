// src/services/cargosService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Cargo, CreateCargoInput, UpdateCargoInput } from '../types/cargo';

const CARGOS_COLLECTION = 'cargos';

/**
 * Obtiene todos los cargos de una organización
 */
export async function getCargos(organizationId: string): Promise<Cargo[]> {
  try {
    const q = query(
      collection(db, CARGOS_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('nombre', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Cargo[];
  } catch (error) {
    console.error('Error al obtener cargos:', error);
    throw error;
  }
}

/**
 * Obtiene un cargo por ID
 */
export async function getCargoById(cargoId: string): Promise<Cargo | null> {
  try {
    const docRef = doc(db, CARGOS_COLLECTION, cargoId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Cargo;
  } catch (error) {
    console.error('Error al obtener cargo:', error);
    throw error;
  }
}

/**
 * Crea un nuevo cargo
 */
export async function createCargo(
  data: CreateCargoInput,
  organizationId: string,
  createdBy: string
): Promise<string> {
  try {
    const cargoData: Omit<Cargo, 'id'> = {
      nombre: data.nombre,
      descripcion: data.descripcion,
      departamento: data.departamento || '',
      nivel: data.nivel || '',
      status: 'active',
      organizationId,
      createdAt: Timestamp.now(),
      createdBy,
      updatedAt: Timestamp.now(),
      updatedBy: createdBy,
    };
    
    const docRef = await addDoc(collection(db, CARGOS_COLLECTION), cargoData);
    
    // Actualizar el documento con su propio ID
    await updateDoc(doc(db, CARGOS_COLLECTION, docRef.id), {
      id: docRef.id,
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error al crear cargo:', error);
    throw error;
  }
}

/**
 * Actualiza un cargo existente
 */
export async function updateCargo(
  cargoId: string,
  data: UpdateCargoInput,
  updatedBy: string
): Promise<void> {
  try {
    const docRef = doc(db, CARGOS_COLLECTION, cargoId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Cargo no encontrado');
    }
    
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
      updatedBy,
    });
  } catch (error) {
    console.error('Error al actualizar cargo:', error);
    throw error;
  }
}

/**
 * Desactiva un cargo
 */
export async function deactivateCargo(cargoId: string, updatedBy: string): Promise<void> {
  try {
    await updateCargo(cargoId, { status: 'inactive' }, updatedBy);
  } catch (error) {
    console.error('Error al desactivar cargo:', error);
    throw error;
  }
}

/**
 * Activa un cargo
 */
export async function activateCargo(cargoId: string, updatedBy: string): Promise<void> {
  try {
    await updateCargo(cargoId, { status: 'active' }, updatedBy);
  } catch (error) {
    console.error('Error al activar cargo:', error);
    throw error;
  }
}

/**
 * Elimina un cargo permanentemente
 */
export async function deleteCargo(cargoId: string): Promise<void> {
  try {
    const docRef = doc(db, CARGOS_COLLECTION, cargoId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error al eliminar cargo:', error);
    throw error;
  }
}
