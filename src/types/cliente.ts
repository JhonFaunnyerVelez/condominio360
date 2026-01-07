// src/types/cliente.ts
import { Timestamp } from 'firebase/firestore';

/**
 * Estado del cliente
 */
export type ClienteEstado = 'activo' | 'inactivo';

/**
 * Modelo de Cliente
 * Representa un cliente en el sistema
 */
export interface Cliente {
  id: string;
  nombre: string;
  apellido: string;
  apodo?: string;
  cedula: string;
  celular: string;
  telefono?: string;
  email?: string;
  ciudad?: string;
  barrio?: string;
  direccion?: string;
  referencia?: string;
  telefonoReferencia?: string;
  estado: ClienteEstado;
  
  // Metadata
  fechaCreacion: Timestamp | string;
  fechaActualizacion: Timestamp | string;
  creadoPor: string;
  actualizadoPor: string;
  
  // Organización (para multi-tenant)
  organizationId: string;
}

/**
 * Datos para crear un nuevo cliente
 */
export interface CreateClienteInput {
  nombre: string;
  apellido: string;
  apodo?: string;
  cedula: string;
  celular: string;
  telefono?: string;
  email?: string;
  ciudad?: string;
  barrio?: string;
  direccion?: string;
  referencia?: string;
  telefonoReferencia?: string;
  estado?: ClienteEstado;
}

/**
 * Datos para actualizar un cliente existente
 */
export interface UpdateClienteInput {
  nombre?: string;
  apellido?: string;
  apodo?: string;
  cedula?: string;
  celular?: string;
  telefono?: string;
  email?: string;
  ciudad?: string;
  barrio?: string;
  direccion?: string;
  referencia?: string;
  telefonoReferencia?: string;
  estado?: ClienteEstado;
}

