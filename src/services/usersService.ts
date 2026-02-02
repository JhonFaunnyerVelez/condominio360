// src/services/usersService.ts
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
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import type { User, CreateUserInput, UpdateUserInput } from '../types/user';
import { logAction } from './logService';
import { LogAction, LogEntity } from '../types/log';

const USERS_COLLECTION = 'users';

/**
 * Sube una foto de perfil a Firebase Storage
 */
export async function uploadUserPhoto(userId: string, file: File): Promise<string> {
  try {
    const fileExtension = file.name.split('.').pop();
    const fileName = `${userId}.${fileExtension}`;
    const storageRef = ref(storage, `users/photos/${fileName}`);
    
    await uploadBytes(storageRef, file);
    const photoURL = await getDownloadURL(storageRef);
    
    return photoURL;
  } catch (error) {
    console.error('Error al subir foto de perfil:', error);
    throw new Error('Error al subir la foto de perfil');
  }
}

/**
 * Elimina la foto de perfil de Firebase Storage
 */
export async function deleteUserPhoto(userId: string, photoURL: string): Promise<void> {
  try {
    if (!photoURL) return;
    
    // Extract the full path from Firebase Storage URL
    // URL format: https://firebasestorage.googleapis.com/v0/b/{bucket}/o/{path}?token=...
    const urlParts = photoURL.split('/o/')[1];
    if (!urlParts) return;
    
    // Decode the path and remove query parameters
    const encodedPath = urlParts.split('?')[0];
    const filePath = decodeURIComponent(encodedPath);
    
    // Only delete if it's in our storage and belongs to this user
    if (filePath.includes('users/photos') && filePath.includes(userId)) {
      const storageRef = ref(storage, filePath);
      await deleteObject(storageRef);
    }
  } catch (error) {
    console.error('Error al eliminar foto de perfil:', error);
    // Don't throw error, just log it
  }
}

/**
 * Obtiene todos los usuarios de una organización
 */
export async function getUsers(organizationId: string): Promise<User[]> {
  try {
    const q = query(
      collection(db, USERS_COLLECTION),
      where('organizationId', '==', organizationId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as User[];
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    throw error;
  }
}

/**
 * Obtiene un usuario por ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as User;
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    throw error;
  }
}

/**
 * Obtiene un usuario por email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const q = query(
      collection(db, USERS_COLLECTION),
      where('email', '==', email)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as User;
  } catch (error) {
    console.error('Error al obtener usuario por email:', error);
    throw error;
  }
}

/**
 * Crea un nuevo usuario solo en Firestore (NO en Firebase Auth)
 * El usuario creará su contraseña en el primer login
 */
export async function createUser(
  data: CreateUserInput,
  organizationId: string,
  createdBy: string,
  photoFile?: File | null
): Promise<string> {
  try {
    const displayName = `${data.firstName} ${data.lastName}`;
    
    // Generar un ID único para el usuario
    const userRef = doc(collection(db, USERS_COLLECTION));
    const userId = userRef.id;
    
    // Upload photo if provided
    let photoURL = '';
    if (photoFile) {
      photoURL = await uploadUserPhoto(userId, photoFile);
    }
    
    // Crear documento en Firestore (NO en Auth todavía)
    const userData: Omit<User, 'id'> = {
      email: data.email,
      displayName,
      firstName: data.firstName,
      lastName: data.lastName,
      photoURL,
      phone: data.phone || '',
      position: data.position || '',
      status: 'pending',
      role: data.role,
      permissions: {
        canCreateQuotes: data.role === 'administrador',
        canEditQuotes: data.role === 'administrador',
        canDeleteQuotes: data.role === 'administrador',
        canManageUsers: data.role === 'administrador',
        canViewReports: true,
        canManageProjects: data.role === 'administrador',
      },
      organizationId,
      branch: data.branch || '',
      isFirstLogin: true,
      passwordConfigured: false,
      mustChangePassword: false, // No hay contraseña temporal que cambiar
      createdAt: Timestamp.now(),
      createdBy,
      updatedAt: Timestamp.now(),
      updatedBy: createdBy,
    };
    
    await setDoc(userRef, {
      ...userData,
      id: userId,
    });
    
    console.log('✅ Usuario creado en Firestore:', {
      email: data.email,
      uid: userId,
      note: 'El usuario creará su contraseña en el primer login',
    });
    
    // Log de creación
    await logAction(
      LogAction.CREATE,
      LogEntity.USUARIO,
      `Usuario creado: ${displayName} (${data.email})`,
      {
        userId: createdBy,
        entityId: userId,
        organizationId,
        metadata: {
          email: data.email,
          displayName,
          role: data.role,
        },
      }
    );
    
    return userId;
  } catch (error) {
    console.error('Error al crear usuario:', error);
    throw error;
  }
}

/**
 * Actualiza un usuario existente
 */
export async function updateUser(
  userId: string,
  data: UpdateUserInput,
  updatedBy: string,
  photoFile?: File | null,
  removePhoto?: boolean
): Promise<void> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Usuario no encontrado');
    }
    
    const currentData = docSnap.data();
    
    const updateData: any = {
      ...data,
      updatedAt: Timestamp.now(),
      updatedBy,
    };
    
    // Si se actualizan firstName o lastName, actualizar displayName
    if (data.firstName || data.lastName) {
      const firstName = data.firstName || currentData.firstName;
      const lastName = data.lastName || currentData.lastName;
      updateData.displayName = `${firstName} ${lastName}`;
    }
    
    // Handle photo update
    if (removePhoto) {
      // Delete current photo if exists
      if (currentData.photoURL) {
        await deleteUserPhoto(userId, currentData.photoURL);
      }
      updateData.photoURL = '';
    } else if (photoFile) {
      // Delete old photo if exists
      if (currentData.photoURL) {
        await deleteUserPhoto(userId, currentData.photoURL);
      }
      // Upload new photo
      updateData.photoURL = await uploadUserPhoto(userId, photoFile);
    }
    
    await updateDoc(docRef, updateData);
    
    // Log de actualización
    const userData = docSnap.data() as User;
    await logAction(
      LogAction.UPDATE,
      LogEntity.USUARIO,
      `Usuario actualizado: ${updateData.displayName || userData.displayName}`,
      {
        userId: updatedBy,
        entityId: userId,
        organizationId: userData.organizationId,
        metadata: {
          email: userData.email,
          displayName: updateData.displayName || userData.displayName,
          role: data.role || userData.role,
        },
      }
    );
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    throw error;
  }
}

/**
 * Desactiva un usuario (soft delete)
 */
export async function deactivateUser(userId: string, updatedBy: string): Promise<void> {
  try {
    await updateUser(userId, { status: 'inactive' }, updatedBy);
  } catch (error) {
    console.error('Error al desactivar usuario:', error);
    throw error;
  }
}

/**
 * Activa un usuario
 */
export async function activateUser(userId: string, updatedBy: string): Promise<void> {
  try {
    await updateUser(userId, { status: 'active' }, updatedBy);
  } catch (error) {
    console.error('Error al activar usuario:', error);
    throw error;
  }
}

/**
 * Elimina un usuario permanentemente
 */
export async function deleteUser(userId: string, deletedBy?: string): Promise<void> {
  try {
    // Get user data to check for photo and for logging
    const docRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    let userData: User | null = null;
    if (docSnap.exists()) {
      userData = docSnap.data() as User;
      
      // Delete photo if exists
      if (userData.photoURL) {
        await deleteUserPhoto(userId, userData.photoURL);
      }
    }
    
    // Delete user document
    await deleteDoc(docRef);
    
    // Log de eliminación
    if (userData) {
      await logAction(
        LogAction.DELETE,
        LogEntity.USUARIO,
        `Usuario eliminado: ${userData.displayName} (${userData.email})`,
        {
          userId: deletedBy || userId,
          entityId: userId,
          organizationId: userData.organizationId,
          metadata: {
            email: userData.email,
            displayName: userData.displayName,
            role: userData.role,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    throw error;
  }
}

/**
 * Actualiza el último login del usuario
 */
export async function updateLastLogin(userId: string): Promise<void> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    await updateDoc(docRef, {
      lastLoginAt: Timestamp.now(),
      isFirstLogin: false,
    });
    
    // Log de LOGIN
    if (docSnap.exists()) {
      const userData = docSnap.data() as User;
      await logAction(
        LogAction.LOGIN,
        LogEntity.AUTH,
        `Usuario inició sesión: ${userData.displayName} (${userData.email || 'sin email'})`,
        {
          userId,
          userEmail: userData.email || null,
          entityId: userId,
          organizationId: userData.organizationId,
          metadata: {
            displayName: userData.displayName,
            email: userData.email,
            role: userData.role,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error al actualizar último login:', error);
    throw error;
  }
}

/**
 * Marca la contraseña como configurada
 */
export async function markPasswordConfigured(userId: string): Promise<void> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    await updateDoc(docRef, {
      passwordConfigured: true,
      mustChangePassword: false,
      status: 'active',
    });
  } catch (error) {
    console.error('Error al marcar contraseña configurada:', error);
    throw error;
  }
}

/**
 * Crea o actualiza el perfil de usuario desde Firebase Auth
 */
export async function syncUserProfile(
  uid: string,
  email: string,
  displayName?: string
): Promise<User> {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      // Usuario ya existe, retornar datos
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as User;
    }
    
    // Usuario no existe, crear perfil básico
    const names = displayName?.split(' ') || ['', ''];
    const userData: Omit<User, 'id'> = {
      email,
      displayName: displayName || email,
      firstName: names[0] || '',
      lastName: names.slice(1).join(' ') || '',
      photoURL: '',
      phone: '',
      position: '',
      status: 'pending',
      role: 'asesor',
      permissions: {
        canCreateQuotes: false,
        canEditQuotes: false,
        canDeleteQuotes: false,
        canManageUsers: false,
        canViewReports: true,
        canManageProjects: false,
      },
      organizationId: 'condominio360',
      branch: '',
      isFirstLogin: true,
      passwordConfigured: true, // Ya configuró en Firebase Auth
      mustChangePassword: false,
      createdAt: Timestamp.now(),
      createdBy: 'system',
      updatedAt: Timestamp.now(),
      updatedBy: 'system',
    };
    
    await setDoc(docRef, { ...userData, id: uid });
    
    return {
      id: uid,
      ...userData,
    } as User;
  } catch (error) {
    console.error('Error al sincronizar perfil de usuario:', error);
    throw error;
  }
}
