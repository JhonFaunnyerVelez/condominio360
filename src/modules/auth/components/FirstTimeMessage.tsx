// src/modules/auth/components/FirstTimeMessage.tsx
import { Info } from 'lucide-react';

export default function FirstTimeMessage() {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-1">
            ¡Bienvenido! Primera vez aquí
          </h3>
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Tu cuenta ha sido creada por un administrador. Para acceder al sistema,
            necesitas configurar tu contraseña personal.
          </p>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
            Elige una contraseña segura que solo tú conozcas.
          </p>
        </div>
      </div>
    </div>
  );
}
