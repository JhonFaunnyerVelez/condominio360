import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import type { Product } from '../types';

interface ImageCatalogModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ImageCatalogModal = ({ product, isOpen, onClose }: ImageCatalogModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'images' | 'technical'>('images');

  // Reset index when modal opens or product changes
  useEffect(() => {
    if (isOpen && product) {
      setCurrentIndex(0);
      setActiveTab('images');
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const images = product.images || [];
  const hasImages = images.length > 0;
  const hasTechnicalSheet = product.technicalSheet;
  const currentImage = hasImages ? images[currentIndex] : null;

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="relative w-full max-w-6xl mx-4 bg-white rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Catálogo del Producto
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {product.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            title="Cerrar"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setActiveTab('images')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'images'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Imágenes {hasImages && `(${images.length})`}
          </button>
          {hasTechnicalSheet && (
            <button
              onClick={() => setActiveTab('technical')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'technical'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="h-4 w-4" />
              Ficha Técnica
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'images' && (
            <>
              {!hasImages ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                  <svg
                    className="h-16 w-16 mb-4 text-gray-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-lg font-medium">Sin imágenes</p>
                  <p className="text-sm mt-1">Este producto no tiene imágenes cargadas</p>
                </div>
              ) : (
                <>
                  {/* Main Image Viewer */}
                  <div className="relative bg-gray-100 rounded-lg overflow-hidden mb-6">
                    <div className="aspect-video flex items-center justify-center">
                      {currentImage && (
                        <img
                          src={currentImage.url}
                          alt={`${product.name} - Imagen ${currentIndex + 1}`}
                          className="max-w-full max-h-full object-contain"
                        />
                      )}
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={goToPrev}
                          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all"
                          title="Anterior"
                        >
                          <ChevronLeft className="h-6 w-6 text-gray-800" />
                        </button>
                        <button
                          onClick={goToNext}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all"
                          title="Siguiente"
                        >
                          <ChevronRight className="h-6 w-6 text-gray-800" />
                        </button>
                      </>
                    )}

                    {/* Image Counter */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/70 text-white rounded-full text-sm font-medium">
                      {currentIndex + 1} / {images.length}
                    </div>
                  </div>

                  {/* Thumbnail Grid */}
                  {images.length > 1 && (
                    <div className="grid grid-cols-6 gap-3">
                      {images.map((img, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentIndex(index)}
                          className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                            index === currentIndex
                              ? 'border-blue-500 ring-2 ring-blue-200'
                              : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt={`Miniatura ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {img.isPrimary && (
                            <div className="absolute top-1 right-1 bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded">
                              Principal
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {activeTab === 'technical' && hasTechnicalSheet && (
            <div className="flex flex-col items-center">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Ficha Técnica</h3>
                <p className="text-sm text-gray-600">Especificaciones técnicas del producto</p>
              </div>
              <div className="bg-gray-100 rounded-lg overflow-hidden max-w-4xl w-full">
                <img
                  src={product.technicalSheet?.url}
                  alt={`Ficha técnica de ${product.name}`}
                  className="w-full h-auto max-h-[600px] object-contain"
                />
              </div>
              <div className="mt-4 text-sm text-gray-500 text-center">
                Haz clic derecho para abrir la ficha técnica en una nueva pestaña
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            {activeTab === 'images' ? (
              hasImages ? (
                <>
                  <span className="font-medium">{images.length}</span> imagen{images.length !== 1 ? 'es' : ''} en total
                </>
              ) : (
                'Sin imágenes'
              )
            ) : (
              hasTechnicalSheet ? (
                'Ficha técnica del producto'
              ) : (
                'Sin ficha técnica'
              )
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors font-medium"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
