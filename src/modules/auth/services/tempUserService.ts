// src/modules/auth/services/tempUserService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import type { TempUser, CreateTempUserInput, User } from '../types/AuthTypes';

const USERS_COLLECTION = 'users';

/**
 * Genera un ID temporal único
 */
export function generateTempId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 11);
  return `TEMP_${timestamp}_${random}`;
}

/**
 * Sanitiza datos del usuario eliminando campos undefined/null
 */
export function sanitizeUserData<T extends Record<string, any>>(data: T): Partial<T> {
  const sanitized: any = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== '') {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Crea un usuario temporal en Firestore
 */
export async function createTempUser(input: CreateTempUserInput): Promise<string> {
  try {
    const tempId = generateTempId();
    const cleanEmail = input.email.trim().toLowerCase();

    // Verificar que no exista ya un usuario con este email
    const existing = await getTempUserByEmail(cleanEmail);
    if (existing) {
      throw new Error('Ya existe un usuario pendiente con este email');
    }

    const tempUserData: Omit<TempUser, 'tempId'> = {
      email: cleanEmail,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      role: input.role,
      status: 'pending',
      passwordConfigured: false,
      organizationId: input.organizationId,
      phone: input.phone?.trim() || '',
      position: input.position?.trim() || '',
      branch: input.branch?.trim() || '',
      department: input.department?.trim() || '',
      createdAt: serverTimestamp() as any,
      createdBy: input.createdBy,
    };

    const tempUserRef = doc(db, USERS_COLLECTION, tempId);
    await setDoc(tempUserRef, sanitizeUserData({
      ...tempUserData,
      tempId,
    }));

    console.log('✅ Usuario temporal creado:', tempId);
    return tempId;
  } catch (error: any) {
    console.error('❌ Error al crear usuario temporal:', error);
    throw new Error(error.message || 'Error al crear usuario temporal');
  }
}

/**
 * Busca un usuario temporal por email
 */
export async function getTempUserByEmail(email: string): Promise<TempUser | null> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(
      usersRef,
      where('email', '==', cleanEmail),
      where('passwordConfigured', '==', false)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    // Buscar específicamente documentos TEMP_
    const tempDoc = querySnapshot.docs.find(doc => doc.id.startsWith('TEMP_'));
    
    if (!tempDoc) {
      return null;
    }

    return {
      tempId: tempDoc.id,
      ...tempDoc.data(),
    } as TempUser;
  } catch (error: any) {
    console.error('❌ Error al buscar usuario temporal:', error);
    throw new Error('Error al buscar usuario');
  }
}

/**
 * Copia el usuario temporal al UID real de Auth
 */
export async function copyTempUser(tempUser: TempUser, uid: string): Promise<void> {
  try {
    const { tempId, ...userData } = tempUser;

    const userRef = doc(db, USERS_COLLECTION, uid);
    await setDoc(userRef, sanitizeUserData({
      ...userData,
      id: uid,
      status: 'active',
      passwordConfigured: true,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    }));

    console.log('✅ Usuario copiado a UID real:', uid);
  } catch (error: any) {
    console.error('❌ Error al copiar usuario:', error);
    throw new Error('Error al copiar datos del usuario');
  }
}

/**
 * Elimina un usuario temporal
 */
export async function deleteTempUser(tempId: string): Promise<void> {
  try {
    if (!tempId.startsWith('TEMP_')) {
      throw new Error('Solo se pueden eliminar documentos temporales');
    }

    const tempUserRef = doc(db, USERS_COLLECTION, tempId);
    await deleteDoc(tempUserRef);

    console.log('✅ Usuario temporal eliminado:', tempId);
  } catch (error: any) {
    console.error('❌ Error al eliminar usuario temporal:', error);
    throw new Error('Error al eliminar usuario temporal');
  }
}

/**
 * Obtiene un usuario por UID
 */
export async function getUserByUID(uid: string): Promise<User | null> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    return {
      id: userSnap.id,
      ...userSnap.data(),
    } as User;
  } catch (error: any) {
    console.error('❌ Error al obtener usuario:', error);
    return null;
  }
}
