// src/types/cargo.ts
import { Timestamp } from 'firebase/firestore';

export interface Cargo {
  id: string;
  nombre: string;
  descripcion: string;
  departamento?: string;
  nivel?: string; // junior, senior, gerencial, ejecutivo
  status: 'active' | 'inactive';
  
  // Metadata
  organizationId: string;
  createdAt: Timestamp | string;
  createdBy: string;
  updatedAt: Timestamp | string;
  updatedBy: string;
}

export interface CreateCargoInput {
  nombre: string;
  descripcion: string;
  departamento?: string;
  nivel?: string;
}

export interface UpdateCargoInput {
  nombre?: string;
  descripcion?: string;
  departamento?: string;
  nivel?: string;
  status?: 'active' | 'inactive';
}
