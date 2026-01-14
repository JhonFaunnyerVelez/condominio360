import { useState, useEffect } from 'react';
import { Zap, Edit2, Check, X } from 'lucide-react';
import type { SystemType } from '../../../types/manualQuotation';

interface GenerationCardProps {
  systemType: SystemType;
  panelCount: number;
  onVentaKWpChange?: (value: number) => void;
  onPotenciaKWhChange?: (value: number) => void;
  onSystemTypeChange?: (value: SystemType) => void;
  onKwpPerPanelChange?: (value: number) => void;
  onHorasDiaChange?: (value: number) => void;
  initialKwpPerPanel?: number;
  initialHorasDia?: number;
  initialVentaKWpBase?: number;
  initialPotenciaKWh?: number;
}

export default function GenerationCard({ 
  systemType, 
  panelCount, 
  onVentaKWpChange,
  onPotenciaKWhChange,
  onSystemTypeChange,
  onKwpPerPanelChange,
  onHorasDiaChange,
  initialKwpPerPanel,
  initialHorasDia,
  initialVentaKWpBase,
  initialPotenciaKWh
}: GenerationCardProps) {
  const [isEditingVentaKWp, setIsEditingVentaKWp] = useState(false);
  const [editableVentaKWp, setEditableVentaKWp] = useState(0);
  const [isEditingPotenciaKWh, setIsEditingPotenciaKWh] = useState(false);
  const [editablePotenciaKWh, setEditablePotenciaKWh] = useState(0);
  const [isEditingKwpPerPanel, setIsEditingKwpPerPanel] = useState(false);
  const [editableKwpPerPanel, setEditableKwpPerPanel] = useState(595);
  const [isEditingHorasDia, setIsEditingHorasDia] = useState(false);
  const [editableHorasDia, setEditableHorasDia] = useState(0);

  // Constants based on system type
  const getSystemConstants = () => {
    switch (systemType) {
      case 'ON_GRID':
        return {
          potenciaKWh: 10,
          horasDia: 6,
          ventaKWpBase: 3300000
        };
      case 'OFF_GRID':
        return {
          potenciaKWh: 11,
          horasDia: 4.5,
          ventaKWpBase: 4500000
        };
      case 'HIBRIDO':
        return {
          potenciaKWh: 10,
          horasDia: 4.5,
          ventaKWpBase: 5500000
        };
      default:
        return {
          potenciaKWh: 10,
          horasDia: 6,
          ventaKWpBase: 3300000
        };
    }
  };

  const constants = getSystemConstants();

  // Calculations
  const kwpPerPanel = editableKwpPerPanel || initialKwpPerPanel || 595;
  const kwpMax = panelCount * kwpPerPanel;
  const potenciaKWh = editablePotenciaKWh || initialPotenciaKWh || constants.potenciaKWh;
  const horasDia = editableHorasDia || initialHorasDia || constants.horasDia;
  const kwhDiaMax = potenciaKWh * horasDia;
  const kwhMesMax = kwhDiaMax * 30;
  const ventaKWpInstalado = editableVentaKWp || constants.ventaKWpBase;
  const ventaEnProyecto = potenciaKWh * ventaKWpInstalado;

  // Initialize editable values when system type changes or initial values are provided
  useEffect(() => {
    const nextVentaKWpBase = initialVentaKWpBase || constants.ventaKWpBase;
    const nextPotenciaKWh = initialPotenciaKWh || constants.potenciaKWh;
    const nextKwpPerPanel = initialKwpPerPanel || 595;
    const nextHorasDia = initialHorasDia || constants.horasDia;

    setEditableVentaKWp(nextVentaKWpBase);
    setEditablePotenciaKWh(nextPotenciaKWh);
    setEditableKwpPerPanel(nextKwpPerPanel);
    setEditableHorasDia(nextHorasDia);

    if (onVentaKWpChange) onVentaKWpChange(nextVentaKWpBase);
    if (onPotenciaKWhChange) onPotenciaKWhChange(nextPotenciaKWh);
    if (onKwpPerPanelChange) onKwpPerPanelChange(nextKwpPerPanel);
    if (onHorasDiaChange) onHorasDiaChange(nextHorasDia);
  }, [systemType, initialVentaKWpBase, initialPotenciaKWh, initialKwpPerPanel, initialHorasDia]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleSaveVentaKWp = () => {
    setIsEditingVentaKWp(false);
    if (onVentaKWpChange) {
      onVentaKWpChange(editableVentaKWp);
    }
  };

  const handleCancelEditVentaKWp = () => {
    setEditableVentaKWp(constants.ventaKWpBase);
    setIsEditingVentaKWp(false);
  };

  const handleSavePotenciaKWh = () => {
    setIsEditingPotenciaKWh(false);
    if (onPotenciaKWhChange) {
      onPotenciaKWhChange(editablePotenciaKWh);
    }
  };

  const handleCancelEditPotenciaKWh = () => {
    setEditablePotenciaKWh(initialPotenciaKWh || constants.potenciaKWh);
    setIsEditingPotenciaKWh(false);
  };

  const handleSaveKwpPerPanel = () => {
    setIsEditingKwpPerPanel(false);
    if (onKwpPerPanelChange) {
      onKwpPerPanelChange(editableKwpPerPanel);
    }
  };

  const handleCancelEditKwpPerPanel = () => {
    setEditableKwpPerPanel(initialKwpPerPanel || 595);
    setIsEditingKwpPerPanel(false);
  };

  const handleSaveHorasDia = () => {
    setIsEditingHorasDia(false);
    if (onHorasDiaChange) {
      onHorasDiaChange(editableHorasDia);
    }
  };

  const handleCancelEditHorasDia = () => {
    setEditableHorasDia(initialHorasDia || constants.horasDia);
    setIsEditingHorasDia(false);
  };


  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Datos de Generación
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-200 font-medium">Tipo de Sistema:</label>
              <select
                value={systemType}
                onChange={(e) => onSystemTypeChange?.(e.target.value as SystemType)}
                className="px-3 py-1.5 text-sm font-medium bg-white dark:bg-gray-900 text-gray-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-slate-300 focus:outline-none"
              >
                <option value="ON_GRID">ON GRID</option>
                <option value="OFF_GRID">OFF GRID</option>
                <option value="HIBRIDO">HÍBRIDO</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {/* KWP MAX */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      KWP MAX
                    </span>
                    {!isEditingKwpPerPanel && (
                      <button
                        onClick={() => setIsEditingKwpPerPanel(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar KWP por panel"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {panelCount} paneles × {isEditingKwpPerPanel ? (
                      <span className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          value={editableKwpPerPanel}
                          onChange={(e) => setEditableKwpPerPanel(Number(e.target.value))}
                          className="w-16 px-1 py-0.5 text-xs border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900"
                          min="0"
                          step="1"
                        />
                        <button
                          onClick={handleSaveKwpPerPanel}
                          className="p-0.5 bg-green-600 text-white rounded hover:bg-green-700"
                          title="Guardar"
                        >
                          <Check className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={handleCancelEditKwpPerPanel}
                          className="p-0.5 bg-gray-600 text-white rounded hover:bg-gray-700"
                          title="Cancelar"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ) : kwpPerPanel}
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {formatNumber(kwpMax)}
              </td>
            </tr>

            {/* POTENCIA KWh */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      POTENCIA KWh
                    </span>
                    {!isEditingPotenciaKWh && (
                      <button
                        onClick={() => setIsEditingPotenciaKWh(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Según tipo de sistema (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingPotenciaKWh ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={editablePotenciaKWh}
                      onChange={(e) => setEditablePotenciaKWh(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="0.1"
                    />
                    <button
                      onClick={handleSavePotenciaKWh}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={handleCancelEditPotenciaKWh}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{potenciaKWh}</span>
                )}
              </td>
            </tr>

            {/* KW/H DIA MAX */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      KW/H DÍA MAX
                    </span>
                    {!isEditingHorasDia && (
                      <button
                        onClick={() => setIsEditingHorasDia(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar horas por día"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {potenciaKWh} × {isEditingHorasDia ? (
                      <span className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          value={editableHorasDia}
                          onChange={(e) => setEditableHorasDia(Number(e.target.value))}
                          className="w-16 px-1 py-0.5 text-xs border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900"
                          min="0"
                          step="0.5"
                        />
                        <button
                          onClick={handleSaveHorasDia}
                          className="p-0.5 bg-green-600 text-white rounded hover:bg-green-700"
                          title="Guardar"
                        >
                          <Check className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={handleCancelEditHorasDia}
                          className="p-0.5 bg-gray-600 text-white rounded hover:bg-gray-700"
                          title="Cancelar"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ) : horasDia} horas
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {formatNumber(kwhDiaMax)}
              </td>
            </tr>

            {/* KW/H MES MAX */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    KW/H MES MAX
                  </span>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatNumber(kwhDiaMax)} × 30 días
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                {formatNumber(kwhMesMax)}
              </td>
            </tr>

            {/* VENTA KWp INSTALADO */}
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-2.5 px-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      VENTA KWp INSTALADO
                    </span>
                    {!isEditingVentaKWp && (
                      <button
                        onClick={() => setIsEditingVentaKWp(true)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-gray-500" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Precio base según sistema (editable)
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-4 text-right">
                {isEditingVentaKWp ? (
                  <div className="flex items-center justify-end gap-2">
                    <input
                      type="number"
                      value={editableVentaKWp}
                      onChange={(e) => setEditableVentaKWp(Number(e.target.value))}
                      className="w-32 px-2 py-1 text-sm font-bold border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      min="0"
                      step="100000"
                    />
                    <button
                      onClick={handleSaveVentaKWp}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                      title="Guardar"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={handleCancelEditVentaKWp}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                      title="Cancelar"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(ventaKWpInstalado)}</span>
                )}
              </td>
            </tr>

            {/* VENTA EN PROYECTO */}
            <tr className="bg-green-50 dark:bg-green-900/20">
              <td className="py-3 px-4">
                <div>
                  <span className="text-sm font-bold text-green-700 dark:text-green-300">
                    VENTA EN PROYECTO
                  </span>
                  <div className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                    {potenciaKWh} × {formatCurrency(ventaKWpInstalado)}
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 text-right">
                <span className="text-lg font-bold text-green-700 dark:text-green-300">
                  {formatCurrency(ventaEnProyecto)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
