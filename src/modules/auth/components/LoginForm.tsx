// src/modules/auth/components/LoginForm.tsx
import { useState } from 'react';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useLogin } from '../hooks/useLogin';
import { APP_CONFIG } from '../../../config/branding';

export default function LoginForm() {
  const { loading, error, handleLogin, clearError } = useLogin();

  const [formData, setFormData] = useState({
    emailUsername: '', // Solo el username, sin @condominio360.com.co
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.emailUsername.trim() || !formData.password) {
      return;
    }

    // Construir el email completo con @condominio360.com.co
    const fullEmail = `${formData.emailUsername.trim().toLowerCase()}@condominio360.com.co`;

    await handleLogin({
      email: fullEmail,
      password: formData.password,
    });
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
              Bienvenido
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Error */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="emailUsername"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Correo Electrónico
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Mail className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="emailUsername"
                  type="text"
                  name="emailUsername"
                  value={formData.emailUsername}
                  onChange={handleChange}
                  required
                  autoFocus
                  autoComplete="username"
                  className="
                    w-full pl-12 pr-48 py-3.5 rounded-l-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-r-0 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="cto"
                  style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
                />
                <div className="
                  px-4 py-3.5 rounded-r-xl
                  bg-gray-100 dark:bg-gray-700
                  border-2 border-l-0 border-gray-200 dark:border-gray-700
                  text-gray-600 dark:text-gray-300
                  font-medium text-sm
                  flex items-center
                  whitespace-nowrap
                ">
                  @condominio360.com.co
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Solo ingresa tu usuario, el dominio se agrega automáticamente
              </p>
            </div>

            {/* Contraseña */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  className="
                    w-full pl-12 pr-4 py-3.5 rounded-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Botón */}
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
                  <span>Iniciando sesión...</span>
                </>
              ) : (
                <>
                  <span>Iniciar Sesión</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="px-8 pb-8">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              ¿Problemas para acceder?{' '}
              <button className="text-primary hover:underline font-medium">
                Contacta al administrador
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
