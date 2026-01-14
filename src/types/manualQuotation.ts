import { Timestamp } from 'firebase/firestore';

export type ManualQuotationStatus = 'sin_terminar' | 'finalizada' | 'aprobada';
export type SystemType = 'ON_GRID' | 'OFF_GRID' | 'HIBRIDO';

export interface ManualQuotationItem {
  productId: string;
  productName: string;
  productDescription: string;
  productImage?: string;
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
  systemType: SystemType;
  systemCapacity?: string;
  items: ManualQuotationItem[];
  total: number;
  status: ManualQuotationStatus;
  notes?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  organizationId?: string;
  // Cost breakdown
  tramite?: number;
  logistica?: number;
  manoDeObra?: number;
  // Generation data (editable values)
  kwpPerPanel?: number; // Default 595
  horasDia?: number; // Default varies by system type
  ventaKWpBase?: number; // Editable base price
  potenciaKWh?: number; // Editable power
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
}

export interface ManualQuotationFormData {
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDocument?: string;
  systemType: SystemType;
  systemCapacity?: string;
  items: ManualQuotationItem[];
  status: ManualQuotationStatus;
  notes?: string;
  tramite?: number;
  logistica?: number;
  manoDeObra?: number;
  // Generation data (editable values)
  kwpPerPanel?: number;
  horasDia?: number;
  ventaKWpBase?: number;
  potenciaKWh?: number;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: Timestamp;
}
