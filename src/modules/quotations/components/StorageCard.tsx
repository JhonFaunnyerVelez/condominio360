import { useState, useEffect } from 'react';
import { Battery, Edit2, Check, X } from 'lucide-react';
import type { SystemType } from '../../../types/manualQuotation';

interface StorageCardProps {
  systemType: SystemType;
  batteryCount: number;
  initialKwhPerBattery?: number;
  onStorageDataChange?: (data: { kwhMaxPorBateria: number; kwhMaxAlDia: number; kwhMaxAlMes: number }) => void;
}

export default function StorageCard({ 
  systemType, 
  batteryCount,
  initialKwhPerBattery = 4.8,
  onStorageDataChange
}: StorageCardProps) {
  const [isEditingKwhPerBattery, setIsEditingKwhPerBattery] = useState(false);
  const [editableKwhPerBattery, setEditableKwhPerBattery] = useState(initialKwhPerBattery);

  // Sync with initial value when it changes
  useEffect(() => {
    setEditableKwhPerBattery(initialKwhPerBattery);
  }, [initialKwhPerBattery]);

  // Calculations
  const kwhMaxPorBateria = editableKwhPerBattery;
  const kwhMaxAlDia = kwhMaxPorBateria * batteryCount;
  const kwhMaxAlMes = kwhMaxAlDia * 30;

  // Notify parent when storage data changes
  useEffect(() => {
    if (onStorageDataChange) {
      onStorageDataChange({ kwhMaxPorBateria, kwhMaxAlDia, kwhMaxAlMes });
    }
  }, [kwhMaxPorBateria, kwhMaxAlDia, kwhMaxAlMes, onStorageDataChange]);

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleSaveKwhPerBattery = () => {
    setIsEditingKwhPerBattery(false);
  };

  const handleCancelEditKwhPerBattery = () => {
    setEditableKwhPerBattery(4.8);
    setIsEditingKwhPerBattery(false);
  };

  const getSystemTypeLabel = () => {
    switch (systemType) {
      case 'OFF_GRID':
        return 'OFF GRID';
      case 'HIBRIDO':
        return 'HÍBRIDO';
      default:
        return systemType;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Battery className="w-5 h-5" />
            Almacenamiento Disponible
          </h3>
          <div className="text-sm text-slate-200">
            {getSystemTypeLabel()} | {batteryCount} Baterías
          </div>
        </div>
      </div>

      {/* Metrics Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {/* CANTIDAD DE BATERIAS */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    CANTIDAD DE BATERÍAS
                  </span>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Total de baterías en cotización
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {batteryCount}
              </td>
            </tr>

            {/* KWH MAX POR BATERIA */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      KWH MAX POR BATERÍA
                    </span>
                    {!isEditingKwhPerBattery && (
                      <button
                        onClick={() => setIsEditingKwhPerBattery(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Capacidad por batería (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingKwhPerBattery ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={editableKwhPerBattery}
                      onChange={(e) => setEditableKwhPerBattery(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="0.1"
                    />
                    <button
                      onClick={handleSaveKwhPerBattery}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={handleCancelEditKwhPerBattery}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{formatNumber(kwhMaxPorBateria)}</span>
                )}
              </td>
            </tr>

            {/* KWH MAX AL DIA */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    KWH MAX AL DÍA
                  </span>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatNumber(kwhMaxPorBateria)} × {batteryCount} baterías
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {formatNumber(kwhMaxAlDia)}
              </td>
            </tr>

            {/* KWH MAX AL MES */}
            <tr className="bg-slate-50 dark:bg-slate-900/50">
              <td className="py-3 px-4">
                <div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    KWH MAX AL MES
                  </span>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {formatNumber(kwhMaxAlDia)} × 30 días
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 text-right">
                <span className="text-lg font-bold text-slate-700 dark:text-slate-300">
                  {formatNumber(kwhMaxAlMes)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
