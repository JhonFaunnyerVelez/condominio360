import { Timestamp } from 'firebase/firestore';

export type ManualQuotationStatus = 'sin_terminar' | 'finalizada' | 'aprobada' | 'vendido';
export type SystemType = 'ON_GRID' | 'OFF_GRID' | 'HIBRIDO';

export interface ManualQuotationItem {
  productId: string;
  productName: string;
  productDescription: string;
  productImage?: string;
  categoryName?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  technicalSheet?: {
    url: string;
    path: string;
  };
}

export interface ManualQuotation {
  id?: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDocument?: string;
  clientAddress?: string;
  systemType: SystemType;
  systemCapacity?: string;
  items: ManualQuotationItem[];
  total: number;
  status: ManualQuotationStatus;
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
  // Cost breakdown
  tramite?: number;
  logistica?: number;
  manoDeObra?: number;
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  // Generation data (editable values)
  kwpPerPanel?: number; // Default 595
  horasDia?: number; // Default varies by system type
  ventaKWpBase?: number; // Editable base price
  potenciaKWh?: number; // Editable power
  // Storage data
  batteryCount?: number; // Number of batteries
  kwhMaxPorBateria?: number; // KWH per battery (editable, default 4.8)
  kwhMaxAlDia?: number; // KWH max per day (calculated)
  kwhMaxAlMes?: number; // KWH max per month (calculated)
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
  soldBy?: string;
  soldByName?: string;
  soldAt?: Timestamp;
}

export interface ManualQuotationFormData {
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDocument?: string;
  clientAddress?: string;
  systemType: SystemType;
  systemCapacity?: string;
  items: ManualQuotationItem[];
  status: ManualQuotationStatus;
  notes?: string;
  createdBy?: string;
  createdByName?: string;
  updatedBy?: string;
  updatedByName?: string;
  tramite?: number;
  logistica?: number;
  manoDeObra?: number;
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  // Generation data (editable values)
  kwpPerPanel?: number;
  horasDia?: number;
  ventaKWpBase?: number;
  potenciaKWh?: number;
  // Storage data
  batteryCount?: number;
  kwhMaxPorBateria?: number;
  kwhMaxAlDia?: number;
  kwhMaxAlMes?: number;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
  soldBy?: string;
  soldByName?: string;
  soldAt?: Timestamp;
}
