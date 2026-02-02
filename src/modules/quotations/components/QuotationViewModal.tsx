import { X, User, Mail, Phone, FileText, Package, Zap, Battery, Calendar, Download, CheckCircle, FileImage, DollarSign, MessageCircle } from 'lucide-react';
import type { ManualQuotation } from '../../../types/manualQuotation';
import { generateQuotationPDF } from '../../../utils/pdfGenerator';
import { approveManualQuotation } from '../../../services/manualQuotations.api';
import { useAuth } from '../../../contexts/AuthContext';
import { useState } from 'react';

interface QuotationViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotation: ManualQuotation | null;
  onQuotationUpdated?: () => void; // Add callback for when quotation is updated
}

export default function QuotationViewModal({ quotation, isOpen, onClose, onQuotationUpdated }: QuotationViewModalProps) {
  const { user } = useAuth();
  const [isApproving, setIsApproving] = useState(false);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  if (!isOpen || !quotation) return null;

  const isAdmin = user?.role === 'administrador';

  const handleApprove = async () => {
    if (!quotation.id || !user) return;
    setIsApproving(true);
    setApprovalError(null);
    try {
      await approveManualQuotation(quotation.id, user.uid, user.displayName || user.email);
      // Call the callback to notify parent component
      if (onQuotationUpdated) {
        onQuotationUpdated();
      }
      // Close the modal after successful approval
      onClose();
    } catch (err: any) {
      setApprovalError(err.message || 'Error al aprobar la cotización');
    } finally {
      setIsApproving(false);
    }
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      await generateQuotationPDF(quotation);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar el PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleWhatsAppContact = () => {
    if (!quotation.clientPhone) return;
    
    // Formatear el número de teléfono (eliminar espacios, guiones, etc.)
    const phoneNumber = quotation.clientPhone.replace(/\s+/g, '').replace(/-/g, '').replace(/\(/g, '').replace(/\)/g, '');
    
    // Crear mensaje predeterminado
    const message = encodeURIComponent(`Hola ${quotation.clientName}, te contacto desde condominio360 sobre tu cotización #${quotation.id?.substring(0, 8).toUpperCase()}. ¿Podemos conversar sobre los detalles?`);
    
    // Abrir WhatsApp Web
    const whatsappUrl = `https://wa.me/57${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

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

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '-';
    }
  };

  const getSystemTypeLabel = () => {
    switch (quotation.systemType) {
      case 'ON_GRID':
        return 'ON GRID';
      case 'OFF_GRID':
        return 'OFF GRID';
      case 'HIBRIDO':
        return 'HÍBRIDO';
      default:
        return quotation.systemType;
    }
  };

  const getStatusBadge = () => {
    switch (quotation.status) {
      case 'sin_terminar':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
            Borrador
          </span>
        );
      case 'finalizada':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
            Finalizada
          </span>
        );
      case 'aprobada':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
            Aprobada
          </span>
        );
      case 'vendido':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
            Vendido
          </span>
        );
      default:
        return null;
    }
  };

  // Count panels and batteries
  const panelCount = quotation.items
    .filter(item => 
      item.productName.toLowerCase().includes('panel') || 
      item.productDescription.toLowerCase().includes('panel')
    )
    .reduce((sum, item) => sum + item.quantity, 0);

  // Use batteryCount from saved quotation, or calculate from items if not saved
  const calculatedBatteryCount = quotation.items
    .filter(item => {
      if (item.categoryName) {
        const categories = item.categoryName.split(',').map(cat => cat.trim());
        return categories.some(cat => 
          cat.toLowerCase() === 'bateria litio' || 
          cat.toLowerCase() === 'bateria gel'
        );
      }
      return false;
    })
    .reduce((sum, item) => sum + item.quantity, 0);
  
  const batteryCount = quotation.batteryCount || calculatedBatteryCount;

  // Calculate generation metrics (use saved editable values when available)
  const defaultKwpPerPanel = 595;
  const kwpPerPanel = quotation.kwpPerPanel ?? defaultKwpPerPanel;
  const kwpMax = panelCount * kwpPerPanel;

  const defaultPotenciaKWh = quotation.systemType === 'OFF_GRID' ? 11 : 10;
  const potenciaKWh = quotation.potenciaKWh ?? defaultPotenciaKWh;

  const defaultHorasDia = quotation.systemType === 'ON_GRID' ? 6 : 4.5;
  const horasDia = quotation.horasDia ?? defaultHorasDia;

  const kwhDiaMax = potenciaKWh * horasDia;
  const kwhMesMax = kwhDiaMax * 30;

  const defaultVentaKWpBase = quotation.systemType === 'ON_GRID' ? 3300000 : 
                      quotation.systemType === 'OFF_GRID' ? 4500000 : 5500000;
  const ventaKWpBase = quotation.ventaKWpBase ?? defaultVentaKWpBase;
  const ventaEnProyecto = potenciaKWh * ventaKWpBase;

  // Battery storage calculations - use saved values from quotation
  const kwhMaxPorBateria = quotation.kwhMaxPorBateria || 4.8;
  const kwhMaxAlDia = quotation.kwhMaxAlDia || (kwhMaxPorBateria * batteryCount);
  const kwhMaxAlMes = quotation.kwhMaxAlMes || (kwhMaxAlDia * 30);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-start justify-center min-h-screen px-4 pt-4 pb-20">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl my-8">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-slate-700 to-slate-800">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <FileText className="w-6 h-6" />
                Cotización #{quotation.id?.slice(-8).toUpperCase()}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Creada el {formatDate(quotation.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge()}
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto space-y-6">
            {/* Client Information */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Información del Cliente
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Nombre Completo
                  </label>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                    {quotation.clientName}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
                    Email
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {quotation.clientEmail || 'No especificado'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
                    Teléfono
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900 dark:text-white">
                      {quotation.clientPhone || 'No especificado'}
                    </span>
                    {quotation.clientPhone && (
                      <button
                        onClick={handleWhatsAppContact}
                        className="flex items-center gap-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                        title="Contactar por WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {quotation.clientDocument && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Documento
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">
                      {quotation.clientDocument}
                    </p>
                  </div>
                )}
                {quotation.clientAddress && (
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Dirección
                    </label>
                    <p className="text-sm text-gray-900 dark:text-white mt-1">
                      {quotation.clientAddress}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* System Information */}
            <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-900/50 dark:to-gray-900/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                Sistema Solar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Tipo de Sistema
                  </label>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                    {getSystemTypeLabel()}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Capacidad
                  </label>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                    {quotation.potenciaKWh !== undefined
                      ? String(quotation.potenciaKWh)
                      : (quotation.systemCapacity || 'No especificado')}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Paneles
                  </label>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                    {panelCount} unidades
                  </p>
                </div>
              </div>
            </div>

            {/* Generation Data */}
            {panelCount > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-6 py-3">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Datos de Generación
                  </h3>
                </div>
                <div className="p-4">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KWP MAX
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwpMax)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          POTENCIA KWh
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {potenciaKWh}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KW/H DÍA MAX
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwhDiaMax)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KW/H MES MAX
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwhMesMax)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          VENTA KWp INSTALADO
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatCurrency(ventaKWpBase)}
                        </td>
                      </tr>
                      <tr className="bg-green-50 dark:bg-green-900/20">
                        <td className="py-3 px-4 text-sm font-bold text-green-700 dark:text-green-300">
                          VENTA EN PROYECTO
                        </td>
                        <td className="py-3 px-4 text-right text-lg font-bold text-green-700 dark:text-green-300">
                          {formatCurrency(ventaEnProyecto)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Cost Breakdown */}
            {(quotation.tramite !== undefined || quotation.logistica !== undefined || quotation.manoDeObra !== undefined || quotation.discount !== undefined) && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 px-6 py-3">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Desglose de Costos
                  </h3>
                </div>
                <div className="p-4">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          VENTA EN PROYECTO
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatCurrency(ventaEnProyecto)}
                        </td>
                      </tr>
                      {quotation.tramite !== undefined && (
                        <tr>
                          <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            TRÁMITE
                          </td>
                          <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                            {formatCurrency(quotation.tramite)}
                          </td>
                        </tr>
                      )}
                      {quotation.logistica !== undefined && (
                        <tr>
                          <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            LOGÍSTICA
                          </td>
                          <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                            {formatCurrency(quotation.logistica)}
                          </td>
                        </tr>
                      )}
                      {quotation.manoDeObra !== undefined && (
                        <tr>
                          <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            MANO DE OBRA
                          </td>
                          <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                            {formatCurrency(quotation.manoDeObra)}
                          </td>
                        </tr>
                      )}
                      {quotation.discount !== undefined && quotation.discount > 0 && (
                        <tr>
                          <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            DESCUENTO
                          </td>
                          <td className="py-2 px-4 text-right font-bold text-red-600 dark:text-red-400">
                            -{formatCurrency(quotation.discountType === 'percentage' ? (ventaEnProyecto + (quotation.tramite || 0) + (quotation.logistica || 0) + (quotation.manoDeObra || 0)) * (quotation.discount / 100) : quotation.discount)}
                            {quotation.discountType === 'percentage' && ` (${quotation.discount}%)`}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-blue-50 dark:bg-blue-900/20">
                        <td className="py-3 px-4 text-sm font-bold text-blue-700 dark:text-blue-300">
                          TOTAL
                        </td>
                        <td className="py-3 px-4 text-right text-lg font-bold text-blue-700 dark:text-blue-300">
                          {formatCurrency(quotation.total)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Storage Data */}
            {quotation.items.length > 0 && (quotation.systemType === 'OFF_GRID' || quotation.systemType === 'HIBRIDO') && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-6 py-3">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Battery className="w-5 h-5" />
                    Almacenamiento Disponible
                  </h3>
                </div>
                <div className="p-4">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          CANTIDAD DE BATERÍAS
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {batteryCount}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KWH MAX POR BATERÍA
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwhMaxPorBateria)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KWH MAX AL DÍA
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwhMaxAlDia)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                          KWH MAX AL MES
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-gray-900 dark:text-white">
                          {formatNumber(kwhMaxAlMes)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Products List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-slate-600 dark:bg-slate-700 px-6 py-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Productos ({quotation.items.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Producto
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Cantidad
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {quotation.items.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {item.productImage && (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="w-12 h-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                {item.productName}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {item.productDescription}
                              </div>
                              {item.technicalSheet && (
                                <div className="mt-1">
                                  <button
                                    onClick={() => window.open(item.technicalSheet?.url, '_blank')}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 rounded hover:bg-orange-200 dark:hover:bg-orange-800/40 transition-colors"
                                    title="Ver ficha técnica"
                                  >
                                    <FileImage className="w-3 h-3" />
                                    Ficha Técnica
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                            {item.quantity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Notes */}
            {quotation.notes && (
              <div className="bg-slate-50 dark:bg-slate-900/30 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-300 mb-2">
                  Notas Adicionales
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-400 whitespace-pre-wrap">
                  {quotation.notes}
                </p>
              </div>
            )}

            {/* Sold Info */}
            {quotation.status === 'vendido' && (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-700">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                    Cotización Vendida
                  </h3>
                </div>
                <div className="text-sm text-emerald-700 dark:text-emerald-400">
                  <p>Vendido por: <span className="font-medium">{quotation.soldByName || quotation.soldBy}</span></p>
                  <p>Fecha de venta: {formatDate(quotation.soldAt)}</p>
                </div>
              </div>
            )}

            {/* Approval Info */}
            {(quotation.status === 'aprobada' || quotation.status === 'vendido') && quotation.approvedAt && (
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-700">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <h3 className="text-sm font-semibold text-green-900 dark:text-green-300">
                    Cotización Aprobada
                  </h3>
                </div>
                <div className="text-sm text-green-700 dark:text-green-400">
                  <p>Aprobada por: <span className="font-medium">{quotation.approvedByName || quotation.approvedBy}</span></p>
                  <p>Fecha de aprobación: {formatDate(quotation.approvedAt)}</p>
                </div>
              </div>
            )}

            {/* Approval Error */}
            {approvalError && (
              <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-700">
                <p className="text-sm text-red-700 dark:text-red-400">{approvalError}</p>
              </div>
            )}

            {/* Footer Info */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Última actualización: {formatDate(quotation.updatedAt)}</span>
              </div>
              <div>
                Creado por: {quotation.createdByName || quotation.createdBy}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <div className="flex items-center gap-3">
              {isAdmin && quotation.status === 'finalizada' && (
                <button
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  <CheckCircle className="w-5 h-5" />
                  {isApproving ? 'Aprobando...' : 'Aprobar cotización'}
                </button>
              )}
              <button
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                <Download className="w-5 h-5" />
                {isGeneratingPDF ? 'Generando PDF...' : 'Descargar PDF'}
              </button>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
