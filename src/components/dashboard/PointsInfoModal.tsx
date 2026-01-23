import { X, Award, TrendingUp, DollarSign, Target } from 'lucide-react';

interface PointsInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PointsInfoModal({ isOpen, onClose }: PointsInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Sistema de Puntos</h2>
                <p className="text-purple-100 text-sm">Metodología de recompensas por rendimiento</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Introducción */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-purple-900 dark:text-purple-300 mb-2">¿Cómo funciona?</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  El sistema de puntos recompensa tu trabajo en cada etapa del proceso de cotización. 
                  Ganas puntos por crear cotizaciones y bonificaciones especiales por cerrar ventas exitosas.
                </p>
              </div>
            </div>
          </div>

          {/* Puntos por Estado */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Puntos por Estado de Cotización</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                <div>
                  <p className="font-semibold text-orange-900 dark:text-orange-300">Borrador</p>
                  <p className="text-xs text-orange-700 dark:text-orange-400">Cotización en proceso de creación</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">1</p>
                  <p className="text-xs text-orange-700 dark:text-orange-400">punto</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-300">Finalizada</p>
                  <p className="text-xs text-green-700 dark:text-green-400">Cotización completada y lista</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">2</p>
                  <p className="text-xs text-green-700 dark:text-green-400">puntos</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-300">Aprobada</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400">Cotización aprobada por el cliente</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">3</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400">puntos</p>
                </div>
              </div>
            </div>
          </div>

          {/* Puntos por Ventas */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Bonificación por Ventas</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Cuando una cotización se marca como <span className="font-semibold text-emerald-600 dark:text-emerald-400">vendida</span>, 
              recibes puntos adicionales basados en el monto total de la venta:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">1-10 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">10 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">10-20 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">20 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">20-30 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">30 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">30-40 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">40 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">40-50 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">50 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">50-60 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">60 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">60-70 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">70 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">70-80 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">80 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">80-90 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">90 pts</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">90-100 millones</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">100 pts</p>
              </div>
              <div className="col-span-2 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border-2 border-yellow-400 dark:border-yellow-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-300">Más de 100 millones</p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-400">¡Bonificación especial!</p>
                  </div>
                  <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">150 pts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Ejemplo Práctico */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
            <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Ejemplo Práctico
            </h3>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <p className="font-semibold">Si tienes:</p>
              <ul className="space-y-1 ml-4">
                <li>• 3 cotizaciones en borrador = <span className="font-bold text-orange-600 dark:text-orange-400">3 pts</span></li>
                <li>• 5 cotizaciones finalizadas = <span className="font-bold text-green-600 dark:text-green-400">10 pts</span></li>
                <li>• 2 cotizaciones aprobadas = <span className="font-bold text-blue-600 dark:text-blue-400">6 pts</span></li>
                <li>• 1 venta de 15 millones = <span className="font-bold text-emerald-600 dark:text-emerald-400">20 pts</span></li>
                <li>• 1 venta de 120 millones = <span className="font-bold text-yellow-600 dark:text-yellow-400">150 pts</span></li>
              </ul>
              <div className="pt-3 mt-3 border-t border-blue-200 dark:border-blue-700">
                <p className="font-bold text-lg text-blue-900 dark:text-blue-300">
                  Total: <span className="text-2xl text-purple-600 dark:text-purple-400">189 puntos</span> 🏆
                </p>
              </div>
            </div>
          </div>

          {/* Nota Final */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
              <span className="font-semibold">Nota:</span> Los puntos se calculan automáticamente basándose en todas tus cotizaciones del mes actual.
              ¡Sigue trabajando para escalar en el ranking! 🚀
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-800 p-4 rounded-b-2xl border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
