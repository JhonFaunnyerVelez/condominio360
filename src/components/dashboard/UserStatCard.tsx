import { Target } from 'lucide-react';

interface UserStatCardProps {
  userName: string;
  totalQuotations: number;
  todayQuotations: number;
  manualStats: {
    total: number;
    sin_terminar: number;
    finalizada: number;
    aprobada: number;
  };
  productStats: {
    total: number;
    sin_terminar: number;
    finalizada: number;
  };
  rank: number;
}

export function UserStatCard({ 
  userName, 
  totalQuotations, 
  todayQuotations, 
  manualStats, 
  productStats, 
  rank 
}: UserStatCardProps) {
  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-600 dark:text-yellow-400';
      case 2: return 'text-gray-500 dark:text-gray-400';
      case 3: return 'text-orange-600 dark:text-orange-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
      {/* Header con ranking */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-bold ${getRankColor(rank)}`}>
            {getRankIcon(rank)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
              {userName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Miembro del equipo
            </p>
          </div>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
          <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
            {totalQuotations}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Total Cotizaciones
          </div>
        </div>
        <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {todayQuotations}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Hoy
          </div>
        </div>
      </div>

      {/* Desglose por tipo */}
      <div className="space-y-3">
        {/* Proyectos */}
        <div className="border-l-2 border-emerald-500 pl-3">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              Proyectos
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">{manualStats.total}</span>
          </div>
          {manualStats.total > 0 && (
            <div className="flex gap-2 text-xs mt-1">
              <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded">
                Sin terminar: {manualStats.sin_terminar}
              </span>
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                Finalizadas: {manualStats.finalizada}
              </span>
              <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                Aprobadas: {manualStats.aprobada}
              </span>
            </div>
          )}
        </div>

        {/* Productos */}
        <div className="border-l-2 border-violet-500 pl-3">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
              Productos
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">{productStats.total}</span>
          </div>
          {productStats.total > 0 && (
            <div className="flex gap-2 text-xs mt-1">
              <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded">
                Borradores: {productStats.sin_terminar}
              </span>
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                Finalizadas: {productStats.finalizada}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Indicador de rendimiento */}
      {todayQuotations > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-green-500" />
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              Activo hoy • {todayQuotations} cotización{todayQuotations !== 1 ? 'es' : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
