import { Construction, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UnderConstructionPageProps {
  title: string;
  description?: string;
}

export default function UnderConstructionPage({ 
  title, 
  description = 'Esta sección está en desarrollo y estará disponible próximamente.' 
}: UnderConstructionPageProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-orange-100 to-amber-500 dark:from-gray-900 dark:via-orange-900 dark:to-amber-600 rounded-lg shadow-sm border border-orange-300 dark:border-orange-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <Construction className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                {title}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {description}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="mb-8">
            <Construction className="w-24 h-24 text-orange-500 mx-auto mb-6 animate-pulse" />
          </div>
          
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-8 border border-orange-200 dark:border-orange-800">
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Estamos trabajando para traerte esta funcionalidad pronto.
            </p>
            <div className="flex items-center justify-center gap-2 text-orange-500 font-medium">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
