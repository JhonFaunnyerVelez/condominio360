import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const INACTIVITY_TIMEOUT = 20 * 60 * 1000; // 20 minutos en milisegundos
const WARNING_TIME = 2 * 60 * 1000; // Advertencia 2 minutos antes

export const useInactivityTimeout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const timeoutRef = useRef<number | null>(null);
  const warningTimeoutRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
      
      Swal.fire({
        icon: 'info',
        title: 'Sesión cerrada',
        text: 'Tu sesión ha sido cerrada por inactividad. Por favor, inicia sesión nuevamente.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#3b82f6',
      });
    } catch (error) {
      console.error('Error al cerrar sesión por inactividad:', error);
    }
  }, [logout, navigate]);

  const showWarning = useCallback(() => {
    Swal.fire({
      icon: 'warning',
      title: '¿Sigues ahí?',
      text: 'Tu sesión se cerrará en 2 minutos por inactividad. Mueve el mouse o presiona una tecla para continuar.',
      timer: 120000, // 2 minutos
      timerProgressBar: true,
      showConfirmButton: true,
      confirmButtonText: 'Continuar sesión',
      confirmButtonColor: '#3b82f6',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed || result.isDismissed) {
        // Usuario interactuó, resetear timer
        resetTimer();
      }
    });
  }, []);

  const resetTimer = useCallback(() => {
    lastActivityRef.current = Date.now();

    // Limpiar timeouts existentes
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }

    // Cerrar solo modales de inactividad, no todas las modales
    // Swal.close(); // Comentado para no interferir con otras modales

    // Configurar advertencia (18 minutos)
    warningTimeoutRef.current = setTimeout(() => {
      showWarning();
    }, INACTIVITY_TIMEOUT - WARNING_TIME);

    // Configurar logout automático (20 minutos)
    timeoutRef.current = setTimeout(() => {
      handleLogout();
    }, INACTIVITY_TIMEOUT);
  }, [handleLogout, showWarning]);

  useEffect(() => {
    // Solo activar si hay un usuario autenticado
    if (!user) {
      return;
    }

    // Eventos que indican actividad del usuario
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ];

    // Throttle para evitar resetear el timer demasiado frecuentemente
    let throttleTimeout: number | null = null;
    const handleActivity = () => {
      if (!throttleTimeout) {
        throttleTimeout = setTimeout(() => {
          resetTimer();
          throttleTimeout = null;
        }, 1000); // Throttle de 1 segundo
      }
    };

    // Agregar listeners
    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    // Iniciar timer
    resetTimer();

    // Cleanup
    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
      if (throttleTimeout) {
        clearTimeout(throttleTimeout);
      }
    };
  }, [user, resetTimer]);

  return null;
};
