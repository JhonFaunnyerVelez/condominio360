import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ManualQuotation } from '../types/manualQuotation';
import type { User } from '../types/user';
import { downloadFirebaseStorageImageToDataUrl } from './firebaseStorageImage';
import { getUserById } from '../services/usersService';

export const generateQuotationPDF = async (quotation: ManualQuotation) => {
  const doc = new jsPDF();
  
  // Get creator user information for branch details
  let creatorUser: User | null = null;
  if (quotation.createdBy) {
    try {
      creatorUser = await getUserById(quotation.createdBy);
    } catch (error) {
      console.error('Error fetching creator user:', error);
    }
  }
  
  // Set Helvetica as default font (same as tables)
  doc.setFont('helvetica');
  
  // Helper functions
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  const getSystemTypeLabel = () => {
    switch (quotation.systemType) {
      case 'ON_GRID':
        return 'ON GRID';
      case 'OFF_GRID':
        return 'OFF GRID';
      case 'HIBRIDO':
        return 'HÍBRIDO';
      default:
        return quotation.systemType;
    }
  };

  const getStatusLabel = () => {
    switch (quotation.status) {
      case 'sin_terminar':
        return 'Sin Terminar';
      case 'finalizada':
        return 'Finalizada';
      case 'aprobada':
        return 'Aprobada';
      default:
        return quotation.status;
    }
  };

  // Colors
  const primaryColor: [number, number, number] = [71, 85, 105]; // slate-600 (original)

  // Page margins
  const margin = 15;
  const pageWidth = doc.internal.pageSize.width;
  let yPos = margin;

  // ============ HEADER SECTION ============
  // Background header bar - white
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Company Logo
  try {
    const logoImg = new Image();
    logoImg.src = '/images/cosolar-logo.png';
    doc.addImage(logoImg, 'PNG', margin, 6, 80, 35); // 80x35, moved up slightly
  } catch (error) {
    // Fallback to text if logo fails to load
    doc.setTextColor(0, 0, 0); // Black text for white background
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text('COSOLAR', margin, 22);
  }

  // Quotation Info Box (right side)
  const quotationId = quotation.id?.slice(-8).toUpperCase() || 'N/A';
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0); // Black text for white background
  doc.text('COTIZACIÓN', pageWidth - 55, 15);
  doc.setFontSize(14);
  doc.text(`#${quotationId}`, pageWidth - 55, 22);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0); // Black text
  doc.text(`Fecha: ${formatDate(quotation.createdAt)}`, pageWidth - 55, 30);
  doc.text(`Estado: ${getStatusLabel()}`, pageWidth - 55, 36);
  
  // Add creator name if exists
  if (quotation.createdByName) {
    doc.text(`Creado por: ${quotation.createdByName}`, pageWidth - 55, 42);
  }
  
  // Add approved person if exists
  if (quotation.approvedByName) {
    const yPos = quotation.createdByName ? 48 : 42;
    doc.text(`Aprobado por: ${quotation.approvedByName}`, pageWidth - 55, yPos);
  }
  
  // Divider line to separate header content
  const hasCreator = !!quotation.createdByName;
  const hasApproved = !!quotation.approvedByName;
  const lineY = hasCreator && hasApproved ? 54 : hasCreator || hasApproved ? 48 : 48;
  
  doc.setDrawColor(200, 200, 200); // Light gray
  doc.setLineWidth(0.5);
  doc.line(margin, lineY, pageWidth - margin, lineY);
  
  doc.setTextColor(0, 0, 0); // Reset to black for the rest of the document

  yPos = hasCreator && hasApproved ? 61 : hasCreator || hasApproved ? 55 : 55;

  // Reset text color for content
  doc.setTextColor(0, 0, 0);

  // ============ CLIENT INFORMATION SECTION ============
  // Section header with background - #224b7a
  doc.setFillColor(34, 75, 122); // #224b7a
  doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('INFORMACIÓN DEL CLIENTE', margin + 2, yPos + 3);
  yPos += 12;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  // Two column layout for client info
  doc.setFont('helvetica', 'bold');
  doc.text('Nombre:', margin, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(quotation.clientName, margin + 25, yPos);
  yPos += 6;
  
  doc.setFont('helvetica', 'bold');
  doc.text('Email:', margin, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(quotation.clientEmail || 'No especificado', margin + 25, yPos);
  yPos += 6;
  
  doc.setFont('helvetica', 'bold');
  doc.text('Teléfono:', margin, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(quotation.clientPhone || 'No especificado', margin + 25, yPos);
  yPos += 6;
  
  if (quotation.clientDocument) {
    doc.setFont('helvetica', 'bold');
    doc.text('Documento:', margin, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(quotation.clientDocument, margin + 25, yPos);
    yPos += 6;
  }
  
  if (quotation.clientAddress) {
    doc.setFont('helvetica', 'bold');
    doc.text('Dirección:', margin, yPos);
    doc.setFont('helvetica', 'normal');
    // Handle long addresses by splitting if needed
    const splitAddress = doc.splitTextToSize(quotation.clientAddress, 120);
    doc.text(splitAddress, margin + 25, yPos);
    yPos += splitAddress.length * 5 + 6;
  }
  
  yPos += 8;

  // ============ BRANCH INFORMATION SECTION ============
  if (creatorUser && creatorUser.branch) {
    // Section header with background - #224b7a
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255); // White text
    doc.text('INFORMACIÓN DE LA SUCURSAL', margin + 2, yPos + 3);
    yPos += 12;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Branch info in two column layout
    doc.setFont('helvetica', 'bold');
    doc.text('Sucursal:', margin, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(creatorUser.branch, margin + 25, yPos);
    yPos += 6;
    
    if (creatorUser.email) {
      doc.setFont('helvetica', 'bold');
      doc.text('Email:', margin, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(creatorUser.email, margin + 25, yPos);
      yPos += 6;
    }
    
    if (creatorUser.phone) {
      doc.setFont('helvetica', 'bold');
      doc.text('Teléfono:', margin, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(creatorUser.phone, margin + 25, yPos);
      yPos += 6;
    }
    
    if (creatorUser.displayName) {
      doc.setFont('helvetica', 'bold');
      doc.text('Asesor:', margin, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(creatorUser.displayName, margin + 25, yPos);
      yPos += 6;
    }
    
    yPos += 8;
  }

  // ============ SYSTEM INFORMATION SECTION ============
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255); // White text
  doc.setFillColor(34, 75, 122); // #224b7a
  doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
  doc.text('INFORMACIÓN DEL SISTEMA', margin + 2, yPos + 3);
  yPos += 12;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Tipo de Sistema:', margin, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(getSystemTypeLabel(), margin + 35, yPos);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Capacidad:', margin + 90, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(
    quotation.potenciaKWh !== undefined
      ? String(quotation.potenciaKWh)
      : (quotation.systemCapacity || 'No especificado'),
    margin + 115,
    yPos
  );
  yPos += 10;

  
  // Notes Section
  if (quotation.notes) {
    // Check if we need a new page
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTAS ADICIONALES', margin, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitNotes = doc.splitTextToSize(quotation.notes, 180);
    doc.text(splitNotes, margin, yPos);
    yPos += splitNotes.length * 5 + 5;
  }

  // Count panels and batteries
  const panelCount = quotation.items
    .filter(item => 
      item.productName.toLowerCase().includes('panel') ||
      item.productDescription.toLowerCase().includes('panel')
    )
    .reduce((sum, item) => sum + item.quantity, 0);

  // Use saved batteryCount from quotation, or calculate if not saved
  const calculatedBatteryCount = quotation.items
    .filter(item => {
      if (item.categoryName) {
        const categories = item.categoryName.split(',').map(cat => cat.trim());
        return categories.some(cat => 
          cat.toLowerCase() === 'bateria litio' || 
          cat.toLowerCase() === 'bateria gel'
        );
      }
      return false;
    })
    .reduce((sum, item) => sum + item.quantity, 0);
  
  const batteryCount = quotation.batteryCount || calculatedBatteryCount;

  // Calculate generation metrics (used in multiple sections) using saved values when available
  const defaultKwpPerPanel = 595;
  const kwpPerPanel = quotation.kwpPerPanel ?? defaultKwpPerPanel;
  const defaultPotenciaKWh = quotation.systemType === 'OFF_GRID' ? 11 : 10;
  const potenciaKWh = quotation.potenciaKWh ?? defaultPotenciaKWh;
  const defaultHorasDia = quotation.systemType === 'ON_GRID' ? 6 : 4.5;
  const horasDia = quotation.horasDia ?? defaultHorasDia;
  const defaultVentaKWpBase = quotation.systemType === 'ON_GRID'
    ? 3300000
    : (quotation.systemType === 'OFF_GRID' ? 4500000 : 5500000);
  const ventaKWpBase = quotation.ventaKWpBase ?? defaultVentaKWpBase;
  const ventaEnProyecto = potenciaKWh * ventaKWpBase;

  // ============ STORAGE DATA SECTION ============
  if (batteryCount > 0 && (quotation.systemType === 'OFF_GRID' || quotation.systemType === 'HIBRIDO')) {
    // Check if we need a new page
    if (yPos > 220) {
      doc.addPage();
      yPos = margin + 10;
    }

    // Section header - #224b7a
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('ALMACENAMIENTO DISPONIBLE', margin + 4, yPos + 3);
    yPos += 12;

    // Calculate storage metrics - use saved values from quotation
    const kwhMaxPorBateria = quotation.kwhMaxPorBateria || 4.8;
    const kwhMaxAlDia = quotation.kwhMaxAlDia || (kwhMaxPorBateria * batteryCount);
    const kwhMaxAlMes = quotation.kwhMaxAlMes || (kwhMaxAlDia * 30);

    const formatNumber = (value: number) => {
      return new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value);
    };

    // Data box with border
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 30, 'S');

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    yPos += 5;

    doc.setFont('helvetica', 'bold');
    doc.text('Cantidad de baterías:', margin + 3, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(batteryCount.toString(), margin + 60, yPos);

    doc.setFont('helvetica', 'bold');
    doc.text('Kwh max por batería:', margin + 3, yPos + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(kwhMaxPorBateria), margin + 60, yPos + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Kwh max al día:', margin + 3, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(kwhMaxAlDia), margin + 60, yPos + 12);

    // Highlight total
    doc.setFillColor(239, 246, 255); // blue-50
    doc.rect(margin, yPos + 16, pageWidth - 2 * margin, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175); // blue-800
    doc.setFontSize(10);
    doc.text('Kwh max al mes:', margin + 3, yPos + 21);
    doc.text(formatNumber(kwhMaxAlMes), margin + 60, yPos + 21);

    yPos += 38;
  }

  // ============ GENERATION DATA SECTION ============
  if (panelCount > 0) {
    // Check if we need a new page
    if (yPos > 200) {
      doc.addPage();
      yPos = margin + 10;
    }

    // Section header - #224b7a
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('DATOS DE GENERACIÓN', margin + 4, yPos + 3);
    yPos += 12;

    // Calculate generation metrics
    const kwpMax = panelCount * kwpPerPanel;
    const kwhDiaMax = potenciaKWh * horasDia;
    const kwhMesMax = kwhDiaMax * 30;

    const formatNumber = (value: number) => {
      return new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value);
    };

    // Data box with border
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 48, 'S');

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    yPos += 5;

    // Left column
    doc.setFont('helvetica', 'bold');
    doc.text('Kwp max:', margin + 3, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(kwpMax), margin + 50, yPos);

    doc.setFont('helvetica', 'bold');
    doc.text('Potencia (kwh):', margin + 3, yPos + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(potenciaKWh), margin + 50, yPos + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Horas/día:', margin + 3, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(horasDia), margin + 50, yPos + 12);

    doc.setFont('helvetica', 'bold');
    doc.text('Kwh/día max:', margin + 3, yPos + 18);
    doc.setFont('helvetica', 'normal');
    doc.text(formatNumber(kwhDiaMax), margin + 50, yPos + 18);

    // Highlight total
    doc.setFillColor(254, 252, 232); // yellow-50
    doc.rect(margin, yPos + 24, pageWidth - 2 * margin, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(133, 77, 14); // yellow-800
    doc.setFontSize(10);
    doc.text('Kwh/mes max:', margin + 3, yPos + 29);
    doc.text(formatNumber(kwhMesMax), margin + 50, yPos + 29);

    // Highlight VENTA EN PROYECTO - subtle like KWH/MES MAX
    doc.setFillColor(254, 252, 232); // yellow-50 (same as KWH/MES MAX)
    doc.rect(margin, yPos + 30, pageWidth - 2 * margin, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(133, 77, 14); // yellow-800 (same as KWH/MES MAX)
    doc.setFontSize(10);
    doc.text('VENTA EN PROYECTO:', margin + 3, yPos + 35);
    doc.text(formatCurrency(ventaEnProyecto), margin + 50, yPos + 35);

    yPos += 50;
  }

  // ============ COST BREAKDOWN SECTION ============
  if (quotation.tramite !== undefined || quotation.logistica !== undefined || quotation.manoDeObra !== undefined || (quotation.discount !== undefined && quotation.discount > 0)) {
    // Check if we need a new page
    if (yPos > 220) {
      doc.addPage();
      yPos = margin;
    }

    // Section header with background - #224b7a
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('DESGLOSE DE COSTOS', margin + 2, yPos + 3);
    yPos += 12;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    // Create cost breakdown table
    const costData = [];
    
    // Venta en proyecto
    costData.push(['Venta en proyecto', formatCurrency(ventaEnProyecto)]);
    
    // Tramite
    if (quotation.tramite !== undefined) {
      costData.push(['Trámite', formatCurrency(quotation.tramite)]);
    }
    
    // Logistica
    if (quotation.logistica !== undefined) {
      costData.push(['Logística', formatCurrency(quotation.logistica)]);
    }
    
    // Mano de obra
    if (quotation.manoDeObra !== undefined) {
      costData.push(['Mano de obra', formatCurrency(quotation.manoDeObra)]);
    }
    
    // Calculate subtotal
    const subtotal = ventaEnProyecto + (quotation.tramite || 0) + (quotation.logistica || 0) + (quotation.manoDeObra || 0);
    
    // Discount
    let discountAmount = 0;
    if (quotation.discount !== undefined && quotation.discount > 0) {
      discountAmount = quotation.discountType === 'percentage' 
        ? subtotal * (quotation.discount / 100)
        : quotation.discount;
      
      costData.push([
        'DESCUENTO', 
        `-${formatCurrency(discountAmount)}${quotation.discountType === 'percentage' ? ` (${quotation.discount}%)` : ''}`
      ]);
    }
    
    // Total
    const total = subtotal - discountAmount;
    costData.push(['TOTAL', formatCurrency(total)]);

    autoTable(doc, {
      startY: yPos,
      body: costData,
      theme: 'striped',
      headStyles: {
        fillColor: [34, 75, 122], // #224b7a
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251] as [number, number, number],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: [226, 232, 240],
        lineWidth: 0.1,
      },
      columnStyles: {
        0: { cellWidth: 120, fontStyle: 'bold' },
        1: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
      },
      tableWidth: pageWidth - 2 * margin, // Full width like other sections
      willDrawCell: (data: any) => {
        // Highlight total with subtle green background
        if (data.row.raw[0] === 'TOTAL') {
          doc.setFillColor(240, 253, 244); // green-50 (light green)
          doc.setTextColor(34, 197, 94); // green-600 (dark green text)
          doc.setFontSize(10); // Larger font
          doc.setFont('helvetica', 'bold');
        }
        // Highlight discount in red
        if (data.row.raw[0] === 'DESCUENTO') {
          doc.setTextColor(220, 38, 38); // Red color
        }
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 12;
  }

  // ============ PRODUCTS AND SERVICES SECTION ============
  if (quotation.items.length > 0) {
    // Check if we need a new page
    if (yPos > 220) {
      doc.addPage();
      yPos = margin;
    }

    // Section header - #224b7a
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 8, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('PRODUCTOS Y SERVICIOS', margin + 2, yPos + 3);
    yPos += 12;

    // Create products table
    const productsData = quotation.items.map(item => [
      item.productName,
      item.productDescription || 
      item.categoryName || 
      `Producto - ${item.productId}` || 
      'Sin descripción',
      item.quantity.toString()
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Producto', 'Descripción', 'Cantidad']],
      body: productsData,
      theme: 'striped',
      headStyles: {
        fillColor: [34, 75, 122], // #224b7a
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251] as [number, number, number],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: [226, 232, 240],
        lineWidth: 0.1,
      },
      columnStyles: {
        0: { cellWidth: 80, fontStyle: 'bold' },
        1: { cellWidth: 'auto', fontStyle: 'normal' },
        2: { cellWidth: 40, halign: 'center', fontStyle: 'bold' },
      },
      tableWidth: pageWidth - 2 * margin,
    });

    yPos = (doc as any).lastAutoTable.finalY + 12;
  }

  // Notes Section
  if (quotation.notes) {
    // Check if we need a new page
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTAS ADICIONALES', margin, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitNotes = doc.splitTextToSize(quotation.notes, 180);
    doc.text(splitNotes, margin, yPos);
    yPos += splitNotes.length * 5 + 5;
  }

  // ============ TECHNICAL SHEETS SECTION ============
  const itemsWithTechnicalSheets = quotation.items.filter(item => item.technicalSheet);
  
  if (itemsWithTechnicalSheets.length > 0) {
    // Move technical sheets to the end of the document
    doc.addPage();
    yPos = margin;
    
    // Section header - #224b7a
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.setFillColor(34, 75, 122); // #224b7a
    doc.rect(margin, yPos - 2, pageWidth - 2 * margin, 10, 'F');
    doc.text('FICHAS TÉCNICAS DE PRODUCTOS', margin + 2, yPos + 6);
    yPos += 20;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Add introductory text
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.text('Las siguientes fichas técnicas corresponden a los productos incluidos en esta cotización:', margin, yPos);
    yPos += 15;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    
    for (let i = 0; i < itemsWithTechnicalSheets.length; i++) {
      const item = itemsWithTechnicalSheets[i];
      
      // Check if we need a new page for this technical sheet
      if (yPos > 180) {
        doc.addPage();
        yPos = margin;
      }
      
      // Product header with better styling
      doc.setFillColor(245, 245, 245);
      doc.rect(margin, yPos, pageWidth - 2 * margin, 25, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${i + 1}. ${item.productName}`, margin + 5, yPos + 8);
      
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(item.productDescription, margin + 5, yPos + 17);
      
      yPos += 35;
      
      // Add technical sheet image with larger size and better styling
      if (item.technicalSheet?.url) {
        try {
          console.log('🔍 Loading technical sheet:', item.technicalSheet.url);
          
          // Check if we need a new page for the image
          if (yPos > 120) {
            doc.addPage();
            yPos = margin;
          }
          
          // Firebase Storage requiere CORS configurado en el bucket para permitir fetch desde el frontend.
          // El PDF no debe depender de URLs externas; por eso convertimos la imagen a dataURL (base64) y la embebemos.
          const { dataUrl, mimeType } = await downloadFirebaseStorageImageToDataUrl(item.technicalSheet.url);
          const format = mimeType.includes('png') ? 'PNG' : 'JPEG';
          
          console.log('✅ Technical sheet loaded successfully:', mimeType);
          
          // Larger image size for better visibility - make it much bigger
          const imgWidth = 160;
          const imgHeight = 180; // Increased from 160 to 180 for better visibility
          const xPos = (pageWidth - imgWidth) / 2;
          
          // Add a border around the image
          doc.setDrawColor(200, 200, 200);
          doc.setLineWidth(0.5);
          doc.rect(xPos - 1, yPos - 1, imgWidth + 2, imgHeight + 2);
          
          // Add the image
          doc.addImage(dataUrl, format, xPos, yPos, imgWidth, imgHeight);
          yPos += imgHeight + 15;
          
          // Add caption below image
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(80, 80, 80);
          doc.text('Ficha técnica del producto', pageWidth / 2 - 40, yPos);
          yPos += 12;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          
          // Add separator line
          if (i < itemsWithTechnicalSheets.length - 1) {
            doc.setDrawColor(220, 220, 220);
            doc.setLineWidth(0.3);
            doc.line(margin, yPos, pageWidth - margin, yPos);
            yPos += 15;
          }
        } catch (error) {
          console.error('❌ Error loading technical sheet:', error);
          console.error('📄 Technical sheet URL:', item.technicalSheet?.url);
          console.error('🔍 Error details:', error instanceof Error ? error.message : 'Unknown error');
          
          // Add a more elegant placeholder box with same larger size
          const boxWidth = 140;
          const boxHeight = 160; // Increased to match image size
          const xPos = (pageWidth - boxWidth) / 2;
          
          doc.setDrawColor(200, 200, 200);
          doc.setFillColor(250, 250, 250);
          doc.rect(xPos, yPos, boxWidth, boxHeight, 'FD');
          
          // Add placeholder text with better styling
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.setTextColor(150, 150, 150);
          doc.text('Ficha técnica', xPos + boxWidth/2 - 30, yPos + boxHeight/2 - 25);
          
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(9);
          doc.setTextColor(120, 120, 120);
          doc.text('No disponible', xPos + boxWidth/2 - 25, yPos + boxHeight/2);
          doc.text('(Error de carga)', xPos + boxWidth/2 - 28, yPos + boxHeight/2 + 10);
          
          yPos += boxHeight + 15;
          
          // Add note below placeholder
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          doc.text('Ficha técnica del producto - No se pudo cargar', pageWidth / 2 - 55, yPos);
          yPos += 12;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          
          // Add separator line
          if (i < itemsWithTechnicalSheets.length - 1) {
            doc.setDrawColor(220, 220, 220);
            doc.setLineWidth(0.3);
            doc.line(margin, yPos, pageWidth - margin, yPos);
            yPos += 15;
          }
        }
      }
      
      yPos += 20; // Extra space between technical sheets
    }
    
    // Add page number for technical sheets section
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(128, 128, 128);
      
      // Footer text for technical sheets pages
      const footerY = 285;
      doc.text('www.cosolar.com.co', margin, footerY);
      doc.text(`Página ${i} de ${pageCount}`, 180, footerY);
    }
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    
    // Footer text
    const footerY = 285;
    doc.text('www.cosolar.com.co', margin, footerY);
    doc.text(`Página ${i} de ${pageCount}`, 180, footerY);
    
    // Created by
    if (quotation.createdByName || quotation.createdBy) {
      let createdByEmail = '';
      
      // Try to get creator email by ID
      if (quotation.createdBy) {
        try {
          const creatorUser = await getUserById(quotation.createdBy);
          createdByEmail = creatorUser?.email || '';
        } catch (error) {
          console.warn('Could not fetch creator user data:', error);
        }
      }
      
      const createdByName = quotation.createdByName || '';
      const createdByText = createdByEmail && createdByName 
        ? `${createdByEmail} - ${createdByName}`
        : createdByEmail || createdByName || quotation.createdBy;
      
      doc.text(
        `Creado por: ${createdByText}`,
        margin,
        footerY + 4
      );
    }
  }

  // Generate filename
  const fileName = `cotizacion_${quotation.clientName.replace(/[^a-zA-Z0-9]/g, '_')}_${formatDate(quotation.createdAt)}.pdf`;
  
  // Save the PDF and return the filename
  doc.save(fileName);
  return fileName;
};
