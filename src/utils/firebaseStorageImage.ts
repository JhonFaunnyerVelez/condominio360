export type DownloadToDataUrlResult = {
  dataUrl: string;
  mimeType: string;
};

export type DownloadToDataUrlOptions = {
  timeoutMs?: number;
};

const blobToDataUrl = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No fue posible convertir el archivo a base64'));
    reader.readAsDataURL(blob);
  });
};

// Firebase Storage puede bloquear la descarga desde el frontend por CORS si el bucket no tiene la configuración adecuada.
// El PDF no debe depender de URLs externas; por eso convertimos la imagen a dataURL (base64) y la embebemos.
export const downloadFirebaseStorageImageToDataUrl = async (
  downloadUrl: string,
  options: DownloadToDataUrlOptions = {}
): Promise<DownloadToDataUrlResult> => {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 20000;

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(downloadUrl, {
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Error HTTP ${res.status} al descargar la imagen`);
    }

    const mimeType = res.headers.get('content-type') || '';
    if (!mimeType.startsWith('image/')) {
      throw new Error('El recurso descargado no es una imagen');
    }

    const blob = await res.blob();
    const dataUrl = await blobToDataUrl(blob);

    return { dataUrl, mimeType };
  } catch (err: any) {
    const message = typeof err?.message === 'string' ? err.message : 'Error desconocido';

    // Cuando hay CORS, normalmente fetch lanza TypeError: Failed to fetch.
    if (
      err?.name === 'AbortError' ||
      message.toLowerCase().includes('aborted') ||
      message.toLowerCase().includes('abort')
    ) {
      throw new Error('Tiempo de espera agotado descargando la imagen');
    }

    if (message.toLowerCase().includes('failed to fetch')) {
      throw new Error(
        'No fue posible descargar la imagen. Posible error de red o CORS del bucket de Firebase Storage.'
      );
    }

    throw new Error(message);
  } finally {
    window.clearTimeout(timeoutId);
  }
};
