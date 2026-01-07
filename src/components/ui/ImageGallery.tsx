import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './button';
import { Dialog, DialogContent } from '../ui/dialog';

interface ImageGalleryProps {
  images: Array<{
    url: string;
    alt?: string;
  }>;
  children: React.ReactNode;
}

export const ImageGallery = ({ images, children }: ImageGalleryProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return <>{children}</>;
  }

  const currentImage = images[currentIndex];
  const hasMultipleImages = images.length > 1;

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  return (
    <>
      <div 
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className="cursor-pointer"
      >
        {children}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl p-0 bg-transparent border-none shadow-none">
          <div className="relative bg-white rounded-lg overflow-hidden">
            <Button
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 z-10 bg-white/80 hover:bg-white/90"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Cerrar</span>
            </Button>

            <div className="relative aspect-square">
              <img
                src={currentImage.url}
                alt={currentImage.alt || 'Imagen del producto'}
                className="w-full h-full object-contain"
              />

              {hasMultipleImages && (
                <>
                  <Button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      goToPrev();
                    }}
                    variant="ghost"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white/90"
                  >
                    <span className="sr-only">Anterior</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </Button>

                  <Button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      goToNext();
                    }}
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white/90"
                  >
                    <span className="sr-only">Siguiente</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </Button>
                </>
              )}
            </div>

            {hasMultipleImages && (
              <div className="flex gap-2 p-4 overflow-x-auto bg-gray-50">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(index);
                    }}
                    className={`w-16 h-16 flex-shrink-0 border-2 rounded-md overflow-hidden ${
                      index === currentIndex ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Miniatura ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
