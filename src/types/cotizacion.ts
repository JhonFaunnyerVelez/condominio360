// src/types/cotizacion.ts
import { Timestamp } from 'firebase/firestore';

export type TipoPersona = 'natural' | 'juridica';
export type TipoLugar = 'residencial' | 'comercial' | 'industrial';
export type TipoSistema = 'on-grid' | 'off-grid' | 'hibrido';
export type TipoRed = '110V' | '220V' | '240V';
export type ModoIngreso = 'simple' | 'detallada';
export type EstadoCotizacion = 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada' | 'terminado';

export interface DatosFactura {
  nombreCliente: string;
  direccion: string;
  consumoKwh: number;
  costoTotal: number;
  valorEnergia: number;
  alumbradoPublico: number;
  periodo: string;
}

export interface Inversor {
  tipo: TipoSistema;
  cantidad: number;
  potencia_unitaria_kw: number;
  potencia_total_kw: number;
  voltaje_entrada: string;
  voltaje_salida: string;
  modelo_sugerido: string;
}

export interface Paneles {
  cantidad: number;
  potencia_unitaria: number;
  tipo: string;
  marca_modelo: string;
}

export interface Baterias {
  aplica: boolean;
  cantidad: number;
  capacidad_unitaria: number;
  capacidad_total: number;
  marcas: string[];
}

export interface Costos {
  precioPorKw: number;
  subtotal: number;
  iva: number;
  total: number;
  rangoMin: number;
  rangoMax: number;
  formula: string;
}

export interface FacturaActual {
  valorEnergia: number;
  alumbradoPublico: number;
  total: number;
}

export interface Ahorros {
  facturaActual: FacturaActual;
  reduccionEnergia: string;
  ahorroMensual: number;
  ahorroAnual: number;
  nuevaFacturaMensual: number;
  notaImportante: string;
  retornoInversion: string;
  retornoInversionTexto: string;
}

export interface ProyeccionAnual {
  costoSinPaneles: number;
  costoConPaneles: number;
  ahorro: number;
  recuperacionInversion: number;
}

export interface Proyecciones {
  ano1: ProyeccionAnual;
  ano3: ProyeccionAnual;
  ano5: ProyeccionAnual;
  ano10: ProyeccionAnual;
  ano25: ProyeccionAnual;
}

export interface DatosTecnicos {
  consumoMensual: number;
  consumoDiario: number;
  formulaCalculo: string;
  horasSolaresPico: number;
}

export interface CotizacionDetalle {
  tipoSistema: TipoSistema;
  justificacionSistema: string;
  potenciaRecomendada: number;
  potenciaRecomendadaTexto: string;
  margenAplicado: number;
  inversor: Inversor;
  paneles: Paneles;
  baterias: Baterias;
  metodologia: string;
  costos: Costos;
  ahorros: Ahorros;
  proyecciones: Proyecciones;
  mensajeCliente: string;
  notas: string[];
  datosTecnicos: DatosTecnicos;
}

export interface Metadata {
  archivo?: string;
  tipo?: string;
  tamano?: number;
  caracteresExtraidos?: number;
}

export interface Cotizacion {
  id?: string;
  nombreCliente: string;
  telefonoCliente: string;
  emailCliente: string;
  tipoPersona: TipoPersona;
  documento: string;
  tipoLugar: TipoLugar;
  tipoSistemaPreferido: TipoSistema;
  tipoRed: TipoRed;
  modoIngreso: ModoIngreso;
  datosFactura: DatosFactura;
  cotizacion: CotizacionDetalle;
  recomendacion: string;
  metadata?: Metadata;
  modoDemo: boolean;
  pdfFactura: string | null;
  estado: EstadoCotizacion;
  creadoEn: string | Timestamp;
  actualizadoEn?: string | Timestamp;
  organizationId?: string;
  creadoPor?: string;
}
