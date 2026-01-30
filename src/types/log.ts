// src/types/log.ts
import { Timestamp } from 'firebase/firestore';

/**
 * Tipos de acciones que se pueden registrar en el log
 */
export const LogAction = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
} as const;

export type LogAction = typeof LogAction[keyof typeof LogAction];

/**
 * Entidades del sistema que pueden ser registradas
 */
export const LogEntity = {
  // Cotizaciones
  COTIZACION_WEB: 'COTIZACION_WEB',
  COTIZACION_MANUAL: 'COTIZACION_MANUAL',
  COTIZACION_PRODUCTO: 'COTIZACION_PRODUCTO',
  
  // Clientes
  CLIENTE: 'CLIENTE',
  
  // Productos
  PRODUCTO: 'PRODUCTO',
  
  // Usuarios
  USUARIO: 'USUARIO',
  
  // Configuración
  SUCURSAL: 'SUCURSAL',
  CARGO: 'CARGO',
  
  // Autenticación
  AUTH: 'AUTH',
} as const;

export type LogEntity = typeof LogEntity[keyof typeof LogEntity];

/**
 * Interfaz del Log del sistema
 */
export interface SystemLog {
  id: string;
  timestamp: Timestamp;
  userId: string | null;
  userEmail: string | null;
  action: LogAction;
  entity: LogEntity;
  entityId: string | null;
  description: string;
  organizationId: string;
  metadata?: Record<string, any>; // Información adicional opcional
}

/**
 * Input para crear un nuevo log
 */
export interface CreateLogInput {
  userId: string | null;
  userEmail: string | null;
  action: LogAction;
  entity: LogEntity;
  entityId: string | null;
  description: string;
  organizationId: string;
  metadata?: Record<string, any>;
}
