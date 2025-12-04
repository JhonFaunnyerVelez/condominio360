// src/pages/SetupPasswordPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { APP_CONFIG } from '../config/branding';
import { Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { updatePassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function SetupPasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { userProfile } = useAuth();
  const navigate = useNavigate();

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return 'La contraseña debe tener al menos 8 caracteres';
    }
    if (!/[A-Z]/.test(password)) {
      return 'La contraseña debe contener al menos una letra mayúscula';
    }
    if (!/[a-z]/.test(password)) {
      return 'La contraseña debe contener al menos una letra minúscula';
    }
    if (!/[0-9]/.test(password)) {
      return 'La contraseña debe contener al menos un número';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validaciones
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !userProfile) {
        throw new Error('No hay usuario autenticado');
      }

      // 1. Actualizar contraseña en Firebase Auth
      await updatePassword(currentUser, newPassword);

      // 2. Actualizar flags en Firestore
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        passwordConfigured: true,
        isFirstLogin: false,
        mustChangePassword: false,
        temporaryPassword: null, // Eliminar contraseña temporal
        updatedAt: new Date(),
      });

      // 3. Redirigir al dashboard
      navigate('/', { replace: true });
      window.location.reload(); // Recargar para actualizar el contexto
    } catch (err: any) {
      console.error('Error al configurar contraseña:', err);
      setError(err.message || 'Error al configurar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Logo y Título */}
          <div className="text-center pt-12 pb-8 px-8 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
            <img 
              src={APP_CONFIG.logoPath} 
              alt={APP_CONFIG.clientName}
              className="h-16 w-auto mx-auto mb-6 object-contain"
            />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Configura tu Contraseña
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Por seguridad, debes cambiar tu contraseña temporal
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Info del usuario */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Usuario:</strong> {userProfile?.email}
              </p>
            </div>

            {/* Nueva Contraseña */}
            <div>
              <label 
                htmlFor="newPassword" 
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Nueva Contraseña *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="
                    w-full pl-12 pr-12 py-3.5 rounded-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="Mínimo 8 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirmar Contraseña */}
            <div>
              <label 
                htmlFor="confirmPassword" 
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Confirmar Contraseña *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="
                    w-full pl-12 pr-12 py-3.5 rounded-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="Repite la contraseña"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Requisitos */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                La contraseña debe contener:
              </p>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <li className="flex items-center gap-2">
                  <span className={newPassword.length >= 8 ? 'text-green-600' : ''}>
                    {newPassword.length >= 8 ? '✓' : '○'} Al menos 8 caracteres
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={/[A-Z]/.test(newPassword) ? 'text-green-600' : ''}>
                    {/[A-Z]/.test(newPassword) ? '✓' : '○'} Una letra mayúscula
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={/[a-z]/.test(newPassword) ? 'text-green-600' : ''}>
                    {/[a-z]/.test(newPassword) ? '✓' : '○'} Una letra minúscula
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={/[0-9]/.test(newPassword) ? 'text-green-600' : ''}>
                    {/[0-9]/.test(newPassword) ? '✓' : '○'} Un número
                  </span>
                </li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="
                w-full py-4 px-6 rounded-xl
                bg-gradient-to-r from-primary to-primary-light
                hover:shadow-lg hover:scale-[1.02]
                text-white font-semibold
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                focus:ring-2 focus:ring-primary focus:ring-offset-2
                flex items-center justify-center gap-2
              "
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Configurando...</span>
                </>
              ) : (
                <span>Configurar Contraseña</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
