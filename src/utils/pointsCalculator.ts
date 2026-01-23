/**
 * Sistema de Puntos para Cotizaciones
 * 
 * Este sistema recompensa a los usuarios basándose en:
 * 1. El estado de sus cotizaciones
 * 2. El monto de las ventas realizadas
 * 
 * REGLAS DE PUNTUACIÓN:
 * 
 * Por Estado:
 * - Borrador (sin_terminar): 1 punto
 * - Finalizada: 2 puntos
 * - Aprobada: 3 puntos
 * 
 * Por Venta (cotizaciones vendidas):
 * - 1-10 millones: 10 puntos
 * - 10-20 millones: 20 puntos
 * - 20-30 millones: 30 puntos
 * - 30-40 millones: 40 puntos
 * - 40-50 millones: 50 puntos
 * - 50-60 millones: 60 puntos
 * - 60-70 millones: 70 puntos
 * - 70-80 millones: 80 puntos
 * - 80-90 millones: 90 puntos
 * - 90-100 millones: 100 puntos
 * - Más de 100 millones: 150 puntos
 */

export interface QuotationPoints {
  statusPoints: number;
  salePoints: number;
  totalPoints: number;
  breakdown: string;
}

/**
 * Calcula los puntos por estado de cotización
 */
export const calculateStatusPoints = (status: string): number => {
  switch (status) {
    case 'sin_terminar':
      return 1;
    case 'finalizada':
      return 2;
    case 'aprobada':
      return 3;
    case 'vendido':
      return 0; // Los puntos de vendido vienen del monto de venta
    default:
      return 0;
  }
};

/**
 * Calcula los puntos por monto de venta
 * Solo aplica para cotizaciones con estado "vendido"
 */
export const calculateSalePoints = (total: number, status: string): number => {
  if (status !== 'vendido') {
    return 0;
  }

  const millions = total / 1_000_000;

  if (millions <= 10) return 10;
  if (millions <= 20) return 20;
  if (millions <= 30) return 30;
  if (millions <= 40) return 40;
  if (millions <= 50) return 50;
  if (millions <= 60) return 60;
  if (millions <= 70) return 70;
  if (millions <= 80) return 80;
  if (millions <= 90) return 90;
  if (millions <= 100) return 100;
  return 150; // Más de 100 millones
};

/**
 * Calcula el rango de venta para mostrar en el desglose
 */
export const getSaleRange = (total: number): string => {
  const millions = total / 1_000_000;

  if (millions <= 10) return '1-10M';
  if (millions <= 20) return '10-20M';
  if (millions <= 30) return '20-30M';
  if (millions <= 40) return '30-40M';
  if (millions <= 50) return '40-50M';
  if (millions <= 60) return '50-60M';
  if (millions <= 70) return '60-70M';
  if (millions <= 80) return '70-80M';
  if (millions <= 90) return '80-90M';
  if (millions <= 100) return '90-100M';
  return '+100M';
};

/**
 * Calcula los puntos totales de una cotización
 */
export const calculateQuotationPoints = (
  status: string,
  total: number
): QuotationPoints => {
  const statusPoints = calculateStatusPoints(status);
  const salePoints = calculateSalePoints(total, status);
  const totalPoints = statusPoints + salePoints;

  let breakdown = '';
  if (status === 'vendido') {
    const range = getSaleRange(total);
    breakdown = `Venta ${range}: ${salePoints} pts`;
  } else {
    const statusLabels: { [key: string]: string } = {
      sin_terminar: 'Borrador',
      finalizada: 'Finalizada',
      aprobada: 'Aprobada',
    };
    breakdown = `${statusLabels[status] || status}: ${statusPoints} pts`;
  }

  return {
    statusPoints,
    salePoints,
    totalPoints,
    breakdown,
  };
};

/**
 * Calcula los puntos totales de un usuario basándose en todas sus cotizaciones
 */
export const calculateUserTotalPoints = (quotations: any[]): {
  totalPoints: number;
  byStatus: {
    borrador: { count: number; points: number };
    finalizada: { count: number; points: number };
    aprobada: { count: number; points: number };
    vendido: { count: number; points: number };
  };
  salesBreakdown: {
    range: string;
    count: number;
    points: number;
  }[];
} => {
  let totalPoints = 0;
  const byStatus = {
    borrador: { count: 0, points: 0 },
    finalizada: { count: 0, points: 0 },
    aprobada: { count: 0, points: 0 },
    vendido: { count: 0, points: 0 },
  };

  const salesRanges: { [key: string]: { count: number; points: number } } = {
    '1-10M': { count: 0, points: 0 },
    '10-20M': { count: 0, points: 0 },
    '20-30M': { count: 0, points: 0 },
    '30-40M': { count: 0, points: 0 },
    '40-50M': { count: 0, points: 0 },
    '50-60M': { count: 0, points: 0 },
    '60-70M': { count: 0, points: 0 },
    '70-80M': { count: 0, points: 0 },
    '80-90M': { count: 0, points: 0 },
    '90-100M': { count: 0, points: 0 },
    '+100M': { count: 0, points: 0 },
  };

  quotations.forEach((quotation) => {
    const points = calculateQuotationPoints(quotation.status, quotation.total);
    totalPoints += points.totalPoints;

    // Contar por estado
    if (quotation.status === 'sin_terminar') {
      byStatus.borrador.count++;
      byStatus.borrador.points += points.statusPoints;
    } else if (quotation.status === 'finalizada') {
      byStatus.finalizada.count++;
      byStatus.finalizada.points += points.statusPoints;
    } else if (quotation.status === 'aprobada') {
      byStatus.aprobada.count++;
      byStatus.aprobada.points += points.statusPoints;
    } else if (quotation.status === 'vendido') {
      byStatus.vendido.count++;
      byStatus.vendido.points += points.salePoints;

      // Contar por rango de venta
      const range = getSaleRange(quotation.total);
      salesRanges[range].count++;
      salesRanges[range].points += points.salePoints;
    }
  });

  // Convertir salesRanges a array
  const salesBreakdown = Object.entries(salesRanges)
    .filter(([_, data]) => data.count > 0)
    .map(([range, data]) => ({
      range,
      count: data.count,
      points: data.points,
    }));

  return {
    totalPoints,
    byStatus,
    salesBreakdown,
  };
};
