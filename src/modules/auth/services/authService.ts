// src/modules/auth/services/authService.ts
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../../lib/firebase';
import {
  getTempUserByEmail,
  copyTempUser,
  deleteTempUser,
} from './tempUserService';
import type {
  LoginCredentials,
  LoginResult,
  CreatePasswordInput,
  CreatePasswordResult,
} from '../types/AuthTypes';
import { handleAuthError } from '../utils/firebaseErrors';

/**
 * Intenta hacer login con email y contraseña
 * Si falla, verifica si existe un usuario temporal
 */
export async function login(credentials: LoginCredentials): Promise<LoginResult> {
  try {
    const cleanEmail = credentials.email.trim().toLowerCase();
    const { password } = credentials;

    // Intentar login normal
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      
      return {
        success: true,
      };
    } catch (authError: any) {
      // Si el usuario no existe en Auth, verificar si es un usuario temporal
      if (
        authError.code === 'auth/user-not-found' ||
        authError.code === 'auth/invalid-credential' ||
        authError.code === 'auth/wrong-password'
      ) {
        // Buscar usuario temporal
        const tempUser = await getTempUserByEmail(cleanEmail);
        
        if (tempUser) {
          // Usuario temporal encontrado, necesita crear contraseña
          return {
            success: false,
            requiresPasswordSetup: true,
            email: cleanEmail,
          };
        }
      }
      
      // Error real de autenticación
      throw authError;
    }
  } catch (error: any) {
    console.error('❌ Error en login:', error);
    
    return {
      success: false,
      requiresPasswordSetup: false,
      error: handleAuthError(error),
    };
  }
}

/**
 * Crea la contraseña para un usuario temporal
 * Flujo completo: Auth + Firestore
 */
export async function createPassword(
  input: CreatePasswordInput
): Promise<CreatePasswordResult> {
  try {
    const cleanEmail = input.email.trim().toLowerCase();
    const { password, confirmPassword } = input;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
      throw new Error('Las contraseñas no coinciden');
    }

    // Validar fortaleza de contraseña
    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres');
    }

    // 1. Verificar que existe usuario temporal
    const tempUser = await getTempUserByEmail(cleanEmail);
    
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

    // 3. Actualizar displayName en Auth
    await updateProfile(userCredential.user, {
      displayName: `${tempUser.firstName} ${tempUser.lastName}`,
    });

    // 4. Copiar datos del usuario temporal al UID real
    await copyTempUser(tempUser, uid);

    // 5. Eliminar el documento temporal
    await deleteTempUser(tempUser.tempId);

    console.log('✅ Contraseña creada exitosamente:', uid);

    return {
      success: true,
      uid,
      message: 'Contraseña creada exitosamente',
    };
  } catch (error: any) {
    console.error('❌ Error al crear contraseña:', error);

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
 * Cierra la sesión del usuario
 */
export async function logout(): Promise<void> {
  try {
    await firebaseSignOut(auth);
    console.log('✅ Sesión cerrada');
  } catch (error: any) {
    console.error('❌ Error al cerrar sesión:', error);
    throw new Error('Error al cerrar sesión');
  }
}

/**
 * Valida fortaleza de contraseña
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Debe tener al menos 8 caracteres');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Debe contener al menos una letra mayúscula');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Debe contener al menos una letra minúscula');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Debe contener al menos un número');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
