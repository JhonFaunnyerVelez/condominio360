import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ProductQuotation } from '../types/productQuotation';

export const generateProductQuotationPDF = async (quotation: ProductQuotation) => {
  const doc = new jsPDF();
  
    
  // Set Helvetica as default font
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

  const getStatusLabel = () => {
    switch (quotation.status) {
      case 'sin_terminar':
        return 'Borrador';
      case 'finalizada':
        return 'Finalizada';
      default:
        return quotation.status;
    }
  };

  // Colors
  const primaryColor: [number, number, number] = [71, 85, 105]; // slate-600

  // Page margins
  const margin = 15;
  const pageWidth = doc.internal.pageSize.width;
  let yPos = margin;

  // ============ HEADER SECTION ============
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Company Logo
  try {
    const logoImg = new Image();
    logoImg.src = '/images/condominio360-logo.png';
    doc.addImage(logoImg, 'PNG', margin, 6, 80, 35);
  } catch (error) {
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text('condominio360', margin, 22);
  }

  // Quotation Info Box (right side)
  const quotationId = quotation.id?.slice(-8).toUpperCase() || 'N/A';
  const infoBoxX = pageWidth - margin - 70;
  const infoBoxY = 8;
  
  doc.setFillColor(71, 85, 105);
  doc.roundedRect(infoBoxX, infoBoxY, 70, 30, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('COTIZACIÓN', infoBoxX + 35, infoBoxY + 8, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text(`#${quotationId}`, infoBoxX + 35, infoBoxY + 16, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(quotation.createdAt), infoBoxX + 35, infoBoxY + 23, { align: 'center' });
  doc.text(getStatusLabel(), infoBoxX + 35, infoBoxY + 28, { align: 'center' });

  yPos = 50;

  // ============ TITLE ============
  doc.setTextColor(...primaryColor);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('COTIZACIÓN DE PRODUCTOS', margin, yPos);
  yPos += 12;

  // ============ CLIENT INFORMATION ============
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, yPos, pageWidth - 2 * margin, 35, 'F');
  
  yPos += 8;
  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORMACIÓN DEL CLIENTE', margin + 5, yPos);
  
  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  const clientInfo = [
    { label: 'Cliente:', value: quotation.clientName },
    { label: 'Email:', value: quotation.clientEmail || '-' },
    { label: 'Teléfono:', value: quotation.clientPhone || '-' },
    { label: 'Cédula:', value: quotation.clientDocument || '-' },
    { label: 'Dirección:', value: quotation.clientAddress || '-' }
  ];

  clientInfo.forEach((info, index) => {
    if (index < 2) {
      const xPos = index === 0 ? margin + 5 : pageWidth / 2 + 5;
      doc.setFont('helvetica', 'bold');
      doc.text(info.label, xPos, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(info.value, xPos + 20, yPos);
    } else {
      yPos += 6;
      doc.setFont('helvetica', 'bold');
      doc.text(info.label, margin + 5, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(info.value, margin + 25, yPos);
    }
  });

  yPos += 12;

  // ============ PRODUCTS TABLE ============
  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('PRODUCTOS', margin, yPos);
  yPos += 5;

  const tableData = quotation.items.map((item) => [
    item.productName,
    item.quantity.toString(),
    formatCurrency(item.unitPrice),
    `${item.ivaRate}%`,
    formatCurrency(item.subtotal),
    formatCurrency(item.ivaAmount),
    formatCurrency(item.totalWithIVA)
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Producto', 'Cant.', 'Precio Unit.', 'IVA', 'Subtotal', 'Valor IVA', 'Total']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 60 },
      1: { halign: 'center', cellWidth: 15 },
      2: { halign: 'right', cellWidth: 25 },
      3: { halign: 'center', cellWidth: 15 },
      4: { halign: 'right', cellWidth: 25 },
      5: { halign: 'right', cellWidth: 25 },
      6: { halign: 'right', cellWidth: 25 }
    },
    margin: { left: margin, right: margin }
  });

  yPos = (doc as any).lastAutoTable.finalY + 10;

  // ============ TOTALS SECTION ============
  const totalsX = pageWidth - margin - 80;
  
  doc.setFillColor(245, 245, 245);
  doc.rect(totalsX - 5, yPos - 5, 85, 50, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  const totals = [
    { label: 'Subtotal Productos:', value: formatCurrency(quotation.subtotalProducts) },
    { label: 'Total IVA:', value: formatCurrency(quotation.totalIVA) }
  ];

  if (quotation.discount && quotation.discount > 0) {
    const discountAmount = quotation.discountType === 'percentage' 
      ? (quotation.subtotalProducts * quotation.discount) / 100 
      : quotation.discount;
    totals.push({ 
      label: `Descuento (${quotation.discountType === 'percentage' ? quotation.discount + '%' : 'Fijo'}):`, 
      value: `- ${formatCurrency(discountAmount)}` 
    });
  }

  if (quotation.logistica && quotation.logistica > 0) {
    totals.push({ label: 'Logística:', value: formatCurrency(quotation.logistica) });
  }

  totals.forEach((total, index) => {
    doc.setFont('helvetica', 'normal');
    doc.text(total.label, totalsX, yPos + (index * 7));
    doc.setFont('helvetica', 'bold');
    doc.text(total.value, totalsX + 75, yPos + (index * 7), { align: 'right' });
  });

  yPos += totals.length * 7 + 5;

  // Total final
  doc.setFillColor(...primaryColor);
  doc.rect(totalsX - 5, yPos - 3, 85, 12, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', totalsX, yPos + 5);
  doc.text(formatCurrency(quotation.total), totalsX + 75, yPos + 5, { align: 'right' });

  yPos += 20;

  // ============ NOTES SECTION ============
  if (quotation.notes) {
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTAS ADICIONALES', margin, yPos);
    yPos += 8;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const notesLines = doc.splitTextToSize(quotation.notes, pageWidth - 2 * margin);
    doc.text(notesLines, margin, yPos);
  }

  // ============ FOOTER ============
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  return doc;
};

export const downloadProductQuotationPDF = async (quotation: ProductQuotation) => {
  const doc = await generateProductQuotationPDF(quotation);
  const quotationId = quotation.id?.slice(-8).toUpperCase() || 'COTIZACION';
  doc.save(`Cotizacion_Productos_${quotationId}.pdf`);
};
