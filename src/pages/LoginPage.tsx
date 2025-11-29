import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { APP_CONFIG } from '../config/branding';
import { Lock, User, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState(''); // Solo el usuario, sin dominio
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Concatenar el dominio automáticamente
      const fullEmail = username + APP_CONFIG.emailDomain;
      await login(fullEmail, password);
      // Redirigir al dashboard después del login
      navigate('/', { replace: true });
    } catch (err: any) {
      const errorMessage = err.code === 'auth/invalid-credential' 
        ? 'Credenciales inválidas. Verifica tu usuario y contraseña.'
        : err.message || 'Error al iniciar sesión';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-4">
      <div className="w-full max-w-md">
        {/* Card de Login */}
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
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
              </div>
            )}

            <div>
              <label 
                htmlFor="username" 
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
              >
                Usuario
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="
                    w-full pl-12 pr-32 py-3.5 rounded-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="cto"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">
                  {APP_CONFIG.emailDomain}
                </span>
              </div>
            </div>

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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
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
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ¿Problemas para acceder?{' '}
              <a 
                href={`mailto:${APP_CONFIG.supportEmail}`}
                className="text-primary hover:text-primary-light font-medium transition-colors"
              >
                Contactar soporte
              </a>
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © 2024 {APP_CONFIG.clientName}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
