import { Timestamp } from 'firebase/firestore';

export type ProductQuotationStatus = 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido';
export type IVARate = 0 | 16 | 19;

export interface ProductQuotationItem {
  productId: string;
  productName: string;
  productDescription: string;
  productImage?: string;
  quantity: number;
  unitPrice: number; // Precio unitario del producto (sin IVA)
  ivaRate: IVARate; // 0%, 16%, or 19% - se aplica en la cotización
  subtotal: number; // unitPrice * quantity (sin IVA)
  ivaAmount: number; // (subtotal * ivaRate / 100) - calculado
  totalWithIVA: number; // subtotal + ivaAmount - calculado
  technicalSheet?: {
    url: string;
    path: string;
  };
}

export interface ProductQuotation {
  id?: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDocument?: string;
  clientAddress?: string;
  items: ProductQuotationItem[];
  subtotalProducts: number; // Sum of all product subtotals (sin IVA)
  totalIVA: number; // Sum of all IVA amounts
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  logistica?: number;
  total: number; // subtotalProducts + totalIVA - discount + logistica
  status: ProductQuotationStatus;
  notes?: string;
  createdBy: string;
  createdByName?: string;
  createdByPhotoURL?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  updatedBy?: string;
  updatedByName?: string;
  updatedByPhotoURL?: string;
  organizationId?: string;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
  soldBy?: string;
  soldByName?: string;
  soldAt?: Timestamp;
}

export interface ProductQuotationFormData {
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDocument?: string;
  clientAddress?: string;
  items: ProductQuotationItem[];
  status: ProductQuotationStatus;
  notes?: string;
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  logistica?: number;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
  soldBy?: string;
  soldByName?: string;
  soldAt?: Timestamp;
}
