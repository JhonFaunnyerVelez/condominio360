// src/modules/users/components/UserCreatePasswordPage.tsx
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, AlertCircle, ArrowRight, Mail } from 'lucide-react';
import { APP_CONFIG } from '../../../config/branding';
import { useCreatePassword } from '../hooks/useCreatePassword';

export default function UserCreatePasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';

  const {
    loading,
    error,
    passwordErrors,
    handleCreatePassword,
    validatePasswordStrength,
    clearError,
  } = useCreatePassword();

  const [formData, setFormData] = useState({
    email: email,
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    // Si no hay email en el state, redirigir al login
    if (!email) {
      navigate('/login', { replace: true });
    }
  }, [email, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setLocalError('');
    clearError();

    // Validar contraseña en tiempo real
    if (name === 'password') {
      validatePasswordStrength(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    // Validar que las contraseñas coincidan
    if (formData.password !== formData.confirmPassword) {
      setLocalError('Las contraseñas no coinciden');
      return;
    }

    // Validar fortaleza de contraseña
    if (!validatePasswordStrength(formData.password)) {
      setLocalError('La contraseña no cumple con los requisitos de seguridad');
      return;
    }

    await handleCreatePassword({
      email: formData.email,
      password: formData.password,
    });
  };

  const getPasswordStrengthColor = (password: string): string => {
    if (!password) return 'bg-gray-200';
    if (password.length < 8) return 'bg-red-500';
    if (passwordErrors.length > 0) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (!email) {
    return null;
  }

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
              Crea tu Contraseña
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Configura una contraseña segura para tu cuenta
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Mensajes de error */}
            {(error || localError) && (
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 dark:text-red-300 text-sm">
                  {error || localError}
                </p>
              </div>
            )}

            {/* Info del usuario */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 flex items-center gap-3">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  Email
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 font-semibold">
                  {formData.email}
                </p>
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Contraseña *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoFocus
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
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Barra de fortaleza */}
              {formData.password && (
                <div className="mt-2">
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getPasswordStrengthColor(
                        formData.password
                      )}`}
                      style={{
                        width: `${Math.min(
                          (formData.password.length / 12) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}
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
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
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
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Requisitos de contraseña */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                La contraseña debe contener:
              </p>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <li className="flex items-center gap-2">
                  <span
                    className={
                      formData.password.length >= 8
                        ? 'text-green-600 font-semibold'
                        : ''
                    }
                  >
                    {formData.password.length >= 8 ? '✓' : '○'} Al menos 8
                    caracteres
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className={
                      /[A-Z]/.test(formData.password)
                        ? 'text-green-600 font-semibold'
                        : ''
                    }
                  >
                    {/[A-Z]/.test(formData.password) ? '✓' : '○'} Una letra
                    mayúscula
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className={
                      /[a-z]/.test(formData.password)
                        ? 'text-green-600 font-semibold'
                        : ''
                    }
                  >
                    {/[a-z]/.test(formData.password) ? '✓' : '○'} Una letra
                    minúscula
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className={
                      /[0-9]/.test(formData.password)
                        ? 'text-green-600 font-semibold'
                        : ''
                    }
                  >
                    {/[0-9]/.test(formData.password) ? '✓' : '○'} Un número
                  </span>
                </li>
              </ul>
            </div>

            {/* Botón de envío */}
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
                group
              "
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creando contraseña...</span>
                </>
              ) : (
                <>
                  <span>Crear Contraseña</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="px-8 pb-8">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              Al crear tu contraseña, podrás acceder al sistema con tu email y
              contraseña
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
