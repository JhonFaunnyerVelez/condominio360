import { useState, useEffect } from 'react';
import { DollarSign, Edit2, Check, X } from 'lucide-react';

interface CostBreakdownCardProps {
  ventaEnProyecto: number;
  initialTramite?: number;
  initialLogistica?: number;
  initialManoDeObra?: number;
  initialDiscount?: number;
  initialDiscountType?: 'percentage' | 'fixed';
  onCostsChange?: (costs: { tramite: number; logistica: number; manoDeObra: number; discount: number; discountType: 'percentage' | 'fixed' }) => void;
}

export default function CostBreakdownCard({ 
  ventaEnProyecto,
  initialTramite = 0,
  initialLogistica = 0,
  initialManoDeObra = 0,
  initialDiscount = 0,
  initialDiscountType = 'percentage',
  onCostsChange
}: CostBreakdownCardProps) {
  const [isEditingTramite, setIsEditingTramite] = useState(false);
  const [isEditingLogistica, setIsEditingLogistica] = useState(false);
  const [isEditingManoDeObra, setIsEditingManoDeObra] = useState(false);
  const [isEditingDiscount, setIsEditingDiscount] = useState(false);
  
  const [tramite, setTramite] = useState(initialTramite);
  const [logistica, setLogistica] = useState(initialLogistica);
  const [manoDeObra, setManoDeObra] = useState(initialManoDeObra);
  const [discount, setDiscount] = useState(initialDiscount);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>(initialDiscountType);

  // Sync with initial values when they change (e.g., when loading a saved quotation)
  useEffect(() => {
    setTramite(initialTramite);
    setLogistica(initialLogistica);
    setManoDeObra(initialManoDeObra);
    setDiscount(initialDiscount);
    setDiscountType(initialDiscountType);
  }, [initialTramite, initialLogistica, initialManoDeObra, initialDiscount, initialDiscountType]);

  // Notify parent when costs change
  useEffect(() => {
    if (onCostsChange) {
      onCostsChange({ tramite, logistica, manoDeObra, discount, discountType });
    }
  }, [tramite, logistica, manoDeObra, discount, discountType, onCostsChange]);

  // Calculate discount amount
  const discountAmount = discountType === 'percentage' 
    ? (ventaEnProyecto + tramite + logistica + manoDeObra) * (discount / 100)
    : discount;

  const subtotal = ventaEnProyecto + tramite + logistica + manoDeObra;
  const total = subtotal - discountAmount;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 px-6 py-3">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Desglose de Costos
        </h3>
      </div>

      {/* Costs Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {/* SUBTOTAL (VENTA EN PROYECTO) */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    SUBTOTAL
                  </span>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Venta en proyecto
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {formatCurrency(ventaEnProyecto)}
              </td>
            </tr>

            {/* TRAMITE */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      TRÁMITE
                    </span>
                    {!isEditingTramite && (
                      <button
                        onClick={() => setIsEditingTramite(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Costos de trámites (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingTramite ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={tramite}
                      onChange={(e) => setTramite(Number(e.target.value))}
                      className="w-32 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="10000"
                    />
                    <button
                      onClick={() => setIsEditingTramite(false)}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setTramite(initialTramite);
                        setIsEditingTramite(false);
                      }}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(tramite)}</span>
                )}
              </td>
            </tr>

            {/* LOGISTICA */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      LOGÍSTICA
                    </span>
                    {!isEditingLogistica && (
                      <button
                        onClick={() => setIsEditingLogistica(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Costos de logística (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingLogistica ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={logistica}
                      onChange={(e) => setLogistica(Number(e.target.value))}
                      className="w-32 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="10000"
                    />
                    <button
                      onClick={() => setIsEditingLogistica(false)}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setLogistica(initialLogistica);
                        setIsEditingLogistica(false);
                      }}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(logistica)}</span>
                )}
              </td>
            </tr>

            {/* MANO DE OBRA */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      MANO DE OBRA
                    </span>
                    {!isEditingManoDeObra && (
                      <button
                        onClick={() => setIsEditingManoDeObra(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Costos de mano de obra (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingManoDeObra ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={manoDeObra}
                      onChange={(e) => setManoDeObra(Number(e.target.value))}
                      className="w-32 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="10000"
                    />
                    <button
                      onClick={() => setIsEditingManoDeObra(false)}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setManoDeObra(initialManoDeObra);
                        setIsEditingManoDeObra(false);
                      }}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(manoDeObra)}</span>
                )}
              </td>
            </tr>

            {/* DESCUENTO */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      DESCUENTO
                    </span>
                    {!isEditingDiscount && (
                      <button
                        onClick={() => setIsEditingDiscount(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {discountType === 'percentage' ? 'Porcentaje del subtotal' : 'Valor fijo'}
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingDiscount ? (
                  <div className="flex items-center justify-end gap-2">
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
                      className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    >
                      <option value="percentage">%</option>
                      <option value="fixed">$</option>
                    </select>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-32 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step={discountType === 'percentage' ? '1' : '10000'}
                    />
                    <button
                      onClick={() => setIsEditingDiscount(false)}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setDiscount(initialDiscount);
                        setDiscountType(initialDiscountType);
                        setIsEditingDiscount(false);
                      }}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-red-600 dark:text-red-400">
                    -{formatCurrency(discountAmount)}
                    {discountType === 'percentage' && ` (${discount}%)`}
                  </span>
                )}
              </td>
            </tr>

            {/* SUBTOTAL */}
            <tr className="bg-gray-50 dark:bg-gray-900/50">
              <td className="py-2.5 px-4">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  SUBTOTAL
                </span>
              </td>
              <td className="py-2.5 px-4 text-right">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  {formatCurrency(subtotal)}
                </span>
              </td>
            </tr>

            {/* TOTAL */}
            <tr className="bg-blue-50 dark:bg-blue-900/20">
              <td className="py-3 px-4">
                <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                  TOTAL
                </span>
              </td>
              <td className="py-3 px-4 text-right">
                <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                  {formatCurrency(total)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
