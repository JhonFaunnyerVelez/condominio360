// src/services/branchesService.ts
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
import type { Branch, CreateBranchInput, UpdateBranchInput } from '../types/branch';
import { logAction } from './logService';
import { LogAction, LogEntity } from '../types/log';

const BRANCHES_COLLECTION = 'sucursales';

/**
 * Obtiene todas las sucursales de una organización
 */
export async function getBranches(organizationId: string): Promise<Branch[]> {
  try {
    const q = query(
      collection(db, BRANCHES_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('name', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Branch[];
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    throw error;
  }
}

/**
 * Obtiene una sucursal por ID
 */
export async function getBranchById(branchId: string): Promise<Branch | null> {
  try {
    const docRef = doc(db, BRANCHES_COLLECTION, branchId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Branch;
  } catch (error) {
    console.error('Error al obtener sucursal:', error);
    throw error;
  }
}

/**
 * Crea una nueva sucursal
 */
export async function createBranch(
  data: CreateBranchInput,
  organizationId: string,
  createdBy: string
): Promise<string> {
  try {
    const branchData: Omit<Branch, 'id'> = {
      name: data.name,
      code: data.code,
      address: data.address,
      city: data.city,
      department: data.department,
      country: data.country || 'Colombia',
      phone: data.phone,
      email: data.email,
      manager: data.manager || '',
      status: 'active',
      organizationId,
      createdAt: Timestamp.now(),
      createdBy,
      updatedAt: Timestamp.now(),
      updatedBy: createdBy,
    };
    
    const docRef = await addDoc(collection(db, BRANCHES_COLLECTION), branchData);
    
    // Actualizar el documento con su propio ID
    await updateDoc(doc(db, BRANCHES_COLLECTION, docRef.id), {
      id: docRef.id,
    });
    
    // Log de creación
    await logAction(
      LogAction.CREATE,
      LogEntity.SUCURSAL,
      `Sucursal creada: ${data.name} (${data.code})`,
      {
        userId: createdBy,
        entityId: docRef.id,
        organizationId,
        metadata: {
          name: data.name,
          code: data.code,
          city: data.city,
        },
      }
    );
    
    return docRef.id;
  } catch (error) {
    console.error('Error al crear sucursal:', error);
    throw error;
  }
}

/**
 * Actualiza una sucursal existente
 */
export async function updateBranch(
  branchId: string,
  data: UpdateBranchInput,
  updatedBy: string
): Promise<void> {
  try {
    const docRef = doc(db, BRANCHES_COLLECTION, branchId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Sucursal no encontrada');
    }
    
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
      updatedBy,
    });
    
    // Log de actualización
    const branchData = docSnap.data() as Branch;
    await logAction(
      LogAction.UPDATE,
      LogEntity.SUCURSAL,
      `Sucursal actualizada: ${data.name || branchData.name}`,
      {
        userId: updatedBy,
        entityId: branchId,
        organizationId: branchData.organizationId,
        metadata: {
          name: data.name || branchData.name,
          code: data.code || branchData.code,
        },
      }
    );
  } catch (error) {
    console.error('Error al actualizar sucursal:', error);
    throw error;
  }
}

/**
 * Desactiva una sucursal
 */
export async function deactivateBranch(branchId: string, updatedBy: string): Promise<void> {
  try {
    await updateBranch(branchId, { status: 'inactive' }, updatedBy);
  } catch (error) {
    console.error('Error al desactivar sucursal:', error);
    throw error;
  }
}

/**
 * Activa una sucursal
 */
export async function activateBranch(branchId: string, updatedBy: string): Promise<void> {
  try {
    await updateBranch(branchId, { status: 'active' }, updatedBy);
  } catch (error) {
    console.error('Error al activar sucursal:', error);
    throw error;
  }
}

/**
 * Elimina una sucursal permanentemente
 */
export async function deleteBranch(branchId: string, deletedBy?: string): Promise<void> {
  try {
    const docRef = doc(db, BRANCHES_COLLECTION, branchId);
    const docSnap = await getDoc(docRef);
    
    let branchData: Branch | null = null;
    if (docSnap.exists()) {
      branchData = docSnap.data() as Branch;
    }
    
    await deleteDoc(docRef);
    
    // Log de eliminación
    if (branchData) {
      await logAction(
        LogAction.DELETE,
        LogEntity.SUCURSAL,
        `Sucursal eliminada: ${branchData.name} (${branchData.code})`,
        {
          userId: deletedBy || branchData.createdBy,
          entityId: branchId,
          organizationId: branchData.organizationId,
          metadata: {
            name: branchData.name,
            code: branchData.code,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error al eliminar sucursal:', error);
    throw error;
  }
}
