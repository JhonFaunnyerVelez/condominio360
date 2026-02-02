import { X, Download, FileText, MessageCircle } from 'lucide-react';
import type { ProductQuotation } from '../../../types/productQuotation';
import { downloadProductQuotationPDF } from '../../../utils/productQuotationPdfGenerator';
import { useState } from 'react';

interface ProductQuotationViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotation: ProductQuotation | null;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
    });
  } catch {
    return '-';
  }
};

export default function ProductQuotationViewModal({
  isOpen,
  onClose,
  quotation
}: ProductQuotationViewModalProps) {
  const [downloading, setDownloading] = useState(false);

  if (!isOpen || !quotation) return null;

  const handleDownloadPDF = async () => {
    try {
      setDownloading(true);
      await downloadProductQuotationPDF(quotation);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error al descargar el PDF');
    } finally {
      setDownloading(false);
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

  const getStatusBadge = () => {
    const styles: Record<string, string> = {
      sin_terminar: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      finalizada: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      aprobada: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      vendido: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
    };

    const labels: Record<string, string> = {
      sin_terminar: 'Borrador',
      finalizada: 'Finalizada',
      aprobada: 'Aprobada',
      vendido: 'Vendido'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[quotation.status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[quotation.status] || quotation.status}
      </span>
    );
  };

  const discountAmount = quotation.discountType === 'percentage' 
    ? (quotation.subtotalProducts * (quotation.discount || 0)) / 100 
    : (quotation.discount || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-violet-600 dark:from-purple-800 dark:to-violet-800 px-6 py-4 flex items-center justify-between z-10 rounded-t-lg">
          <div className="flex items-center gap-4">
            <FileText className="w-8 h-8 text-white" />
            <div>
              <h2 className="text-2xl font-bold text-white">
                Cotización de Productos
              </h2>
              <p className="text-purple-100 text-sm">
                #{quotation.id?.substring(0, 8).toUpperCase()} - {formatDate(quotation.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors font-semibold disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Descargando...' : 'Descargar PDF'}
            </button>
            <button
              onClick={onClose}
              className="text-white hover:text-purple-200 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status and Info */}
          <div className="flex items-center justify-between">
            {getStatusBadge()}
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Creado por</p>
              <p className="font-semibold text-gray-900 dark:text-white">{quotation.createdByName || 'Usuario'}</p>
            </div>
          </div>

          {/* Client Information */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-purple-600 rounded"></div>
              Información del Cliente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cliente</p>
                <p className="font-semibold text-gray-900 dark:text-white">{quotation.clientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                <p className="font-semibold text-gray-900 dark:text-white">{quotation.clientEmail || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Teléfono</p>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-gray-900 dark:text-white">{quotation.clientPhone || '-'}</p>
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
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cédula</p>
                <p className="font-semibold text-gray-900 dark:text-white">{quotation.clientDocument || '-'}</p>
              </div>
              {quotation.clientAddress && (
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Dirección</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{quotation.clientAddress}</p>
                </div>
              )}
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-purple-600 rounded"></div>
              Productos
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-purple-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Producto</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Cantidad</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Precio Unit.</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">IVA</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Subtotal</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Valor IVA</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {quotation.items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-100 dark:hover:bg-gray-800">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="w-12 h-12 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                            />
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{item.productName}</p>
                            {item.productDescription && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">{item.productDescription}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-900 dark:text-white">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-gray-900 dark:text-white">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium">
                          {item.ivaRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900 dark:text-white">{formatCurrency(item.subtotal)}</td>
                      <td className="px-4 py-3 text-right text-gray-900 dark:text-white">{formatCurrency(item.ivaAmount)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{formatCurrency(item.totalWithIVA)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-purple-600 rounded"></div>
              Resumen
            </h3>
            <div className="space-y-3 max-w-md ml-auto">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">Subtotal Productos:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quotation.subtotalProducts)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">Total IVA:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quotation.totalIVA)}</span>
              </div>
              {quotation.discount && quotation.discount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">
                    Descuento ({quotation.discountType === 'percentage' ? `${quotation.discount}%` : 'Fijo'}):
                  </span>
                  <span className="font-semibold text-red-600 dark:text-red-400">- {formatCurrency(discountAmount)}</span>
                </div>
              )}
              {quotation.logistica && quotation.logistica > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Logística:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quotation.logistica)}</span>
                </div>
              )}
              <div className="border-t-2 border-purple-600 pt-3 flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900 dark:text-white">TOTAL:</span>
                <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">{formatCurrency(quotation.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {quotation.notes && (
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <div className="w-1 h-6 bg-purple-600 rounded"></div>
                Notas Adicionales
              </h3>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{quotation.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-end rounded-b-lg">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-semibold"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
