import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { APP_CONFIG } from '../config/branding';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getAuth } from 'firebase/auth';
import DevelopmentIndicator from '../components/DevelopmentIndicator';

export default function LoginPage() {
  const [emailUsername, setEmailUsername] = useState(''); // Solo el username
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Construir el email completo con @condominio360.com.co
    const cleanEmail = `${emailUsername.trim().toLowerCase()}@condominio360.com.co`;

    try {
      // Intentar login
      await login(cleanEmail, password);
      
      // Después del login exitoso, verificar el estado del usuario en Firestore
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', cleanEmail));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        
        // Verificar si el usuario está inactivo
        if (userData.status === 'inactive') {
          // Cerrar la sesión que se acaba de iniciar
          const auth = getAuth();
          await auth.signOut();
          
          setError('Tu cuenta está inactiva. Contacta al administrador para reactivarla.');
          return;
        }
      }
      
      // Si el usuario está activo o no se encontró en Firestore, permitir el acceso
      navigate('/', { replace: true });
    } catch (err: any) {
      // Si el usuario no existe en Auth, verificar si existe en Firestore
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          // Buscar usuario en Firestore
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('email', '==', cleanEmail));
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            // Usuario existe en Firestore pero no en Auth
            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();

            // Verificar si el usuario está inactivo
            if (userData.status === 'inactive') {
              setError('Tu cuenta está inactiva. Contacta al administrador para reactivarla.');
              return;
            }

            if (!userData.passwordConfigured) {
              // Redirigir a crear contraseña
              navigate('/create-password', {
                state: {
                  email: cleanEmail,
                  userId: userDoc.id,
                },
              });
              return;
            }
          }

          // Si no existe en Firestore o ya tiene contraseña configurada
          setError('Email o contraseña incorrectos');
        } catch (firestoreErr) {
          console.error('Error al verificar usuario en Firestore:', firestoreErr);
          setError('Email o contraseña incorrectos');
        }
      } else if (err.code === 'auth/wrong-password') {
        setError('Email o contraseña incorrectos');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Demasiados intentos fallidos. Intenta más tarde.');
      } else {
        setError(err.message || 'Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!emailUsername.trim()) {
      setResetError('Por favor ingresa tu nombre de usuario');
      return;
    }

    const cleanEmail = `${emailUsername.trim().toLowerCase()}@condominio360.com.co`;
    
    try {
      setResetLoading(true);
      setResetError('');
      setResetSuccess(false);

      // Enviar email de restablecimiento
      await sendPasswordResetEmail(getAuth(), cleanEmail);
      
      setResetSuccess(true);
      // Limpiar el mensaje de éxito después de 5 segundos
      setTimeout(() => setResetSuccess(false), 5000);
    } catch (error: any) {
      console.error('Error sending password reset email:', error);
      if (error.code === 'auth/user-not-found') {
        setResetError('No se encontró una cuenta con este nombre de usuario');
      } else if (error.code === 'auth/invalid-email') {
        setResetError('El formato del correo es inválido');
      } else {
        setResetError('Error al enviar el correo de restablecimiento. Intenta nuevamente.');
      }
    } finally {
      setResetLoading(false);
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
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              Ingresa tus credenciales para continuar
            </p>
            <DevelopmentIndicator className="justify-center" />
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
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
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Mail className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="emailUsername"
                  type="text"
                  value={emailUsername}
                  onChange={(e) => setEmailUsername(e.target.value)}
                  required
                  autoFocus
                  autoComplete="username"
                  className="
                    w-full pl-12 pr-44 py-3.5 rounded-xl
                    bg-gray-50 dark:bg-gray-800
                    border-2 border-gray-200 dark:border-gray-700
                    text-gray-900 dark:text-gray-100
                    focus:ring-2 focus:ring-primary focus:border-primary
                    transition-all
                    placeholder:text-gray-400
                  "
                  placeholder="cto"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <span className="text-gray-500 dark:text-gray-400 font-medium text-sm">
                    @condominio360.com.co
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                Solo ingresa tu usuario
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

          {/* Alertas de Restablecimiento */}
          {resetSuccess && (
            <div className="mx-8 mb-4 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-lg p-4 flex items-start gap-3">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414l4 4a1 1 0 001.414 1.414l-4-4a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414-1.414l-4-4a1 1 0 00-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="text-green-700 dark:text-green-300 text-sm font-medium">
                  ¡Correo enviado exitosamente!
                </p>
                <p className="text-green-600 dark:text-green-400 text-xs mt-1">
                  Revisa tu correo electrónico para restablecer tu contraseña.
                </p>
              </div>
            </div>
          )}

          {resetError && (
            <div className="mx-8 mb-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 dark:text-red-300 text-sm">{resetError}</p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={resetLoading}
              className="text-primary hover:text-primary-light font-medium transition-colors text-sm underline"
            >
              {resetLoading ? 'Enviando...' : '¿Olvidaste tu contraseña?'}
            </button>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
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
            © 2026 {APP_CONFIG.clientName}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
