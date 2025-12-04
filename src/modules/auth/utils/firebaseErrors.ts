// src/modules/auth/utils/firebaseErrors.ts

export const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'El formato del correo electrónico no es válido',
  'auth/user-disabled': 'Esta cuenta ha sido deshabilitada',
  'auth/user-not-found': 'Correo o contraseña incorrectos',
  'auth/wrong-password': 'Correo o contraseña incorrectos',
  'auth/invalid-credential': 'Correo o contraseña incorrectos',
  'auth/email-already-in-use': 'Este correo ya está registrado',
  'auth/weak-password': 'La contraseña es muy débil',
  'auth/too-many-requests': 'Demasiados intentos fallidos. Intenta más tarde',
  'auth/network-request-failed': 'Error de conexión. Verifica tu internet',
  'auth/operation-not-allowed': 'Operación no permitida',
  'auth/requires-recent-login': 'Por seguridad, inicia sesión nuevamente',
};

export function getFirebaseErrorMessage(errorCode: string): string {
  return FIREBASE_ERROR_MESSAGES[errorCode] || 'Error inesperado. Intenta nuevamente';
}

export function isAuthError(error: any): boolean {
  return error?.code?.startsWith('auth/');
}

export function handleAuthError(error: any): string {
  if (isAuthError(error)) {
    return getFirebaseErrorMessage(error.code);
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'Error inesperado. Intenta nuevamente';
}
