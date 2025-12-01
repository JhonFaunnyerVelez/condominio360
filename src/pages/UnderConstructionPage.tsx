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
    <div className="flex items-center justify-center min-h-[600px]">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <Construction className="w-24 h-24 text-primary mx-auto mb-6 animate-pulse" />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {title}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            {description}
          </p>
        </div>
        
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-8 border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
            Estamos trabajando para traerte esta funcionalidad pronto.
          </p>
          <div className="flex items-center justify-center gap-2 text-primary font-medium">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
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
  );
}
