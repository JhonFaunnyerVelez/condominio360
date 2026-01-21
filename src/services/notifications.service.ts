import Swal from 'sweetalert2';

export class NotificationService {
  // Singleton instance
  private static instance: NotificationService;

  private constructor() {}

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Success notifications
  async showSuccess(title: string, text?: string, timer: number = 2000): Promise<void> {
    await Swal.fire({
      icon: 'success',
      title,
      text,
      timer,
      showConfirmButton: false,
      position: 'top-end',
      toast: true,
    });
  }

  async showSuccessModal(title: string, text?: string): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'success',
      title,
      text,
      confirmButtonColor: '#10b981',
      confirmButtonText: 'OK',
    });
    return result.isConfirmed;
  }

  // Error notifications
  async showError(title: string, text?: string): Promise<void> {
    await Swal.fire({
      icon: 'error',
      title,
      text,
      confirmButtonColor: '#ef4444',
    });
  }

  async showErrorToast(title: string, text?: string): Promise<void> {
    await Swal.fire({
      icon: 'error',
      title,
      text,
      timer: 3000,
      showConfirmButton: false,
      position: 'top-end',
      toast: true,
    });
  }

  // Warning notifications
  async showWarning(title: string, text?: string): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'warning',
      title,
      text,
      confirmButtonColor: '#f59e0b',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'OK',
      showCancelButton: false,
    });
    return result.isConfirmed;
  }

  // Info notifications
  async showInfo(title: string, text?: string): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'info',
      title,
      text,
      confirmButtonColor: '#3b82f6',
      confirmButtonText: 'OK',
      showCancelButton: false,
    });
    return result.isConfirmed;
  }

  // Confirmation dialogs
  async showConfirm(
    title: string, 
    text: string, 
    options?: {
      confirmButtonText?: string;
      cancelButtonText?: string;
      confirmButtonColor?: string;
      cancelButtonColor?: string;
      reverseButtons?: boolean;
      allowOutsideClick?: boolean;
      allowEscapeKey?: boolean;
    }
  ): Promise<boolean> {
    const result = await Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: options?.confirmButtonText || 'Sí',
      cancelButtonText: options?.cancelButtonText || 'Cancelar',
      confirmButtonColor: options?.confirmButtonColor || '#ef4444',
      cancelButtonColor: options?.cancelButtonColor || '#6b7280',
      reverseButtons: options?.reverseButtons ?? true,
      allowOutsideClick: options?.allowOutsideClick ?? false,
      allowEscapeKey: options?.allowEscapeKey ?? false,
    });
    return result.isConfirmed;
  }

  // Delete confirmation (specific for quotations)
  async showDeleteConfirmation(
    itemType: string,
    itemName: string
  ): Promise<boolean> {
    
    const result = await Swal.fire({
      title: `¿Eliminar ${itemType}?`,
      text: `¿Estás seguro de eliminar el ${itemType.toLowerCase()} de "${itemName}"? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false,
      allowEscapeKey: false,
    });
    return result.isConfirmed;
  }

  // Loading state
  async showLoading(title: string, text?: string): Promise<void> {
    Swal.fire({
      title,
      text,
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
  }

  hideLoading(): void {
    Swal.hideLoading();
  }

  // Auto-close notification
  async showToast(
    title: string, 
    text?: string, 
    icon: 'success' | 'error' | 'warning' | 'info' = 'success',
    timer: number = 3000
  ): Promise<void> {
    await Swal.fire({
      icon,
      title,
      text,
      timer,
      showConfirmButton: false,
      position: 'top-end',
      toast: true,
    });
  }

  // Generic alert fallback
  alert(message: string): void {
    alert(message);
  }
}

// Export singleton instance
export const notifications = NotificationService.getInstance();
