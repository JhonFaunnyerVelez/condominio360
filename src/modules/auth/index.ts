// src/modules/auth/index.ts

// Types
export type {
  User,
  TempUser,
  CreateTempUserInput,
  LoginCredentials,
  CreatePasswordInput,
  AuthError,
  LoginResult,
  CreatePasswordResult,
  UserRole,
  UserStatus,
} from './types/AuthTypes';

// Services
export {
  login,
  createPassword,
  logout,
  validatePassword,
} from './services/authService';

export {
  createTempUser,
  getTempUserByEmail,
  copyTempUser,
  deleteTempUser,
  getUserByUID,
  generateTempId,
  sanitizeUserData,
} from './services/tempUserService';

// Hooks
export { useLogin } from './hooks/useLogin';
export { useCreatePassword } from './hooks/useCreatePassword';

// Components
export { default as LoginForm } from './components/LoginForm';
export { default as CreatePasswordForm } from './components/CreatePasswordForm';
export { default as FirstTimeMessage } from './components/FirstTimeMessage';

// Utils
export {
  getFirebaseErrorMessage,
  handleAuthError,
  isAuthError,
} from './utils/firebaseErrors';
