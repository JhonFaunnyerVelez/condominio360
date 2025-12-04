// src/modules/users/services/userService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../../../lib/firebase';
import type {
  User,
  TemporaryUser,
  CreateUserInput,
  RegisterPasswordInput,
  RegisterPasswordResult,
} from '../types/UserTypes';
import {
  generateTempId,
  createUserInputToTemporaryUser,
  temporaryUserToUser,
  sanitizeUserData,
} from '../utils/userConverters';

const USERS_COLLECTION = 'users';

/**
 * Crea un usuario temporal en Firestore
 * El admin usa esta función para crear usuarios pendientes
 */
export async function createTemporaryUser(
  input: CreateUserInput
): Promise<{ tempId: string; email: string }> {
  try {
    // Validar que el email no exista ya
    const existingUser = await getTemporaryUserByEmail(input.email);
    if (existingUser) {
      throw new Error('Ya existe un usuario con este email');
    }

    // Generar ID temporal
    const tempId = generateTempId();

    // Convertir input a TemporaryUser
    const tempUserData = createUserInputToTemporaryUser(input);

    // Crear documento temporal
    const tempUserRef = doc(db, USERS_COLLECTION, tempId);
    await setDoc(tempUserRef, {
      ...sanitizeUserData(tempUserData),
      tempId,
    });

    console.log('✅ Usuario temporal creado:', { tempId, email: input.email });

    return {
      tempId,
      email: input.email,
    };
  } catch (error: any) {
    console.error('❌ Error al crear usuario temporal:', error);
    throw new Error(error.message || 'Error al crear usuario temporal');
  }
}

/**
 * Busca un usuario temporal por email
 */
export async function getTemporaryUserByEmail(
  email: string
): Promise<TemporaryUser | null> {
  try {
    const cleanEmail = email.trim().toLowerCase();

    // Buscar en documentos temporales (que empiezan con TEMP_)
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

    // Retornar el primer documento encontrado
    const doc = querySnapshot.docs[0];
    const data = doc.data();

    // Verificar que sea un documento temporal
    if (!doc.id.startsWith('TEMP_')) {
      return null;
    }

    return {
      ...data,
      tempId: doc.id,
    } as TemporaryUser;
  } catch (error: any) {
    console.error('❌ Error al buscar usuario temporal:', error);
    throw new Error('Error al buscar usuario');
  }
}

/**
 * Registra la contraseña del usuario y lo activa
 * Este es el flujo completo: Auth + Firestore
 */
export async function registerPassword(
  input: RegisterPasswordInput
): Promise<RegisterPasswordResult> {
  try {
    const { email, password } = input;
    const cleanEmail = email.trim().toLowerCase();

    // 1. Verificar que existe un usuario temporal con este email
    const tempUser = await getTemporaryUserByEmail(cleanEmail);

    if (!tempUser) {
      throw new Error(
        'No se encontró un usuario pendiente con este email. Contacta al administrador.'
      );
    }

    // 2. Crear usuario en Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      cleanEmail,
      password
    );

    const uid = userCredential.user.uid;

    // 3. Copiar datos del usuario temporal al UID real
    await copyTempUserToUID(tempUser, uid);

    // 4. Eliminar el documento temporal
    await deleteTempUser(tempUser.tempId);

    console.log('✅ Usuario registrado exitosamente:', { uid, email: cleanEmail });

    return {
      success: true,
      uid,
      message: 'Contraseña creada exitosamente',
    };
  } catch (error: any) {
    console.error('❌ Error al registrar contraseña:', error);

    // Manejar errores específicos de Firebase Auth
    if (error.code === 'auth/email-already-in-use') {
      throw new Error(
        'Este email ya tiene una contraseña configurada. Intenta iniciar sesión.'
      );
    }

    if (error.code === 'auth/weak-password') {
      throw new Error('La contraseña es muy débil. Usa al menos 8 caracteres.');
    }

    throw new Error(error.message || 'Error al crear la contraseña');
  }
}

/**
 * Copia el documento temporal al UID real de Auth
 */
export async function copyTempUserToUID(
  tempUser: TemporaryUser,
  uid: string
): Promise<void> {
  try {
    // Convertir TemporaryUser a User
    const userData = temporaryUserToUser(tempUser);

    // Crear documento con el UID real
    const userRef = doc(db, USERS_COLLECTION, uid);
    await setDoc(userRef, {
      ...sanitizeUserData(userData),
      id: uid,
    });

    console.log('✅ Documento copiado a UID real:', uid);
  } catch (error: any) {
    console.error('❌ Error al copiar documento:', error);
    throw new Error('Error al copiar datos del usuario');
  }
}

/**
 * Elimina un documento temporal
 */
export async function deleteTempUser(tempId: string): Promise<void> {
  try {
    // Verificar que sea un ID temporal
    if (!tempId.startsWith('TEMP_')) {
      throw new Error('Solo se pueden eliminar documentos temporales');
    }

    const tempUserRef = doc(db, USERS_COLLECTION, tempId);
    await deleteDoc(tempUserRef);

    console.log('✅ Documento temporal eliminado:', tempId);
  } catch (error: any) {
    console.error('❌ Error al eliminar documento temporal:', error);
    throw new Error('Error al eliminar usuario temporal');
  }
}

/**
 * Obtiene un usuario por UID (usuario real, no temporal)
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
    throw new Error('Error al obtener usuario');
  }
}

/**
 * Obtiene todos los usuarios de una organización (solo usuarios reales)
 */
export async function getUsersByOrganization(
  organizationId: string
): Promise<User[]> {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(
      usersRef,
      where('organizationId', '==', organizationId),
      where('passwordConfigured', '==', true)
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as User[];
  } catch (error: any) {
    console.error('❌ Error al obtener usuarios:', error);
    throw new Error('Error al obtener usuarios');
  }
}

/**
 * Obtiene todos los usuarios temporales de una organización
 */
export async function getTemporaryUsersByOrganization(
  organizationId: string
): Promise<TemporaryUser[]> {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(
      usersRef,
      where('organizationId', '==', organizationId),
      where('passwordConfigured', '==', false)
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs
      .filter((doc) => doc.id.startsWith('TEMP_'))
      .map((doc) => ({
        ...doc.data(),
        tempId: doc.id,
      })) as TemporaryUser[];
  } catch (error: any) {
    console.error('❌ Error al obtener usuarios temporales:', error);
    throw new Error('Error al obtener usuarios temporales');
  }
}
