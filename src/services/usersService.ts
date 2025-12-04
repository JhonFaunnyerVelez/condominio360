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
import { db } from '../lib/firebase';
import type { User, CreateUserInput, UpdateUserInput } from '../types/user';

const USERS_COLLECTION = 'users';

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
  createdBy: string
): Promise<string> {
  try {
    const displayName = `${data.firstName} ${data.lastName}`;
    
    // Generar un ID único para el usuario
    const userRef = doc(collection(db, USERS_COLLECTION));
    const userId = userRef.id;
    
    // Crear documento en Firestore (NO en Auth todavía)
    const userData: Omit<User, 'id'> = {
      email: data.email,
      displayName,
      firstName: data.firstName,
      lastName: data.lastName,
      photoURL: '',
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
      department: data.department || '',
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
  updatedBy: string
): Promise<void> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('Usuario no encontrado');
    }
    
    const updateData: any = {
      ...data,
      updatedAt: Timestamp.now(),
      updatedBy,
    };
    
    // Si se actualizan firstName o lastName, actualizar displayName
    if (data.firstName || data.lastName) {
      const currentData = docSnap.data();
      const firstName = data.firstName || currentData.firstName;
      const lastName = data.lastName || currentData.lastName;
      updateData.displayName = `${firstName} ${lastName}`;
    }
    
    await updateDoc(docRef, updateData);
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
export async function deleteUser(userId: string): Promise<void> {
  try {
    const docRef = doc(db, USERS_COLLECTION, userId);
    await deleteDoc(docRef);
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
    await updateDoc(docRef, {
      lastLoginAt: Timestamp.now(),
      isFirstLogin: false,
    });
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
      organizationId: 'cosolar',
      branch: '',
      department: '',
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
