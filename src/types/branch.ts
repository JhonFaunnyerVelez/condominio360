// src/types/branch.ts
import { Timestamp } from 'firebase/firestore';

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  department: string;
  country: string;
  phone: string;
  email: string;
  manager?: string;
  status: 'active' | 'inactive';
  
  // Información adicional
  coordinates?: {
    lat: number;
    lng: number;
  };
  workingHours?: {
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
  };
  
  // Metadata
  organizationId: string;
  createdAt: Timestamp | string;
  createdBy: string;
  updatedAt: Timestamp | string;
  updatedBy: string;
}

export interface CreateBranchInput {
  name: string;
  code: string;
  address: string;
  city: string;
  department: string;
  country?: string;
  phone: string;
  email: string;
  manager?: string;
}

export interface UpdateBranchInput {
  name?: string;
  code?: string;
  address?: string;
  city?: string;
  department?: string;
  country?: string;
  phone?: string;
  email?: string;
  manager?: string;
  status?: 'active' | 'inactive';
}
