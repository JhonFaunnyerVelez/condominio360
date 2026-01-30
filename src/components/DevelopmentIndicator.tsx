// src/components/DevelopmentIndicator.tsx
import { AlertTriangle } from 'lucide-react';
import { isDevelopment } from '../utils/environment';
import type { DevelopmentIndicatorProps } from '../utils/environment';

export default function DevelopmentIndicator({ 
  className = '', 
  showText = true 
}: DevelopmentIndicatorProps) {
  if (!isDevelopment) return null;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-full">
        <AlertTriangle className="w-3.5 h-3.5 text-yellow-600 dark:text-yellow-400" />
        {showText && (
          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300">
            DESARROLLO
          </span>
        )}
      </div>
    </div>
  );
}
