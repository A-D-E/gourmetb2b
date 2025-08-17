import jsPDF from 'jspdf';
import { formatPriceWithVat } from './vat';
import { PDFOrder, PDFProduct } from '@/types';

export const generateOrderPDF = (order: PDFOrder, products: PDFProduct[], type: 'details' | 'invoice' = 'details') => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.width;
  const pageHeight = pdf.internal.pageSize.height;
  let yPosition = 20;

  // Header
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  const title = type === 'invoice' ? 'RECHNUNG' : 'BESTELLDETAILS';
  pdf.text(title, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 15;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Bestellnummer: ${order.id}`, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 20;

  // Company Info (left side)
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Ihr Unternehmen GmbH', 20, yPosition);
  
  yPosition += 5;
  pdf.setFont('helvetica', 'normal');
  pdf.text('Musterstraße 123', 20, yPosition);
  
  yPosition += 5;
  pdf.text('12345 Musterstadt', 20, yPosition);
  
  yPosition += 5;
  pdf.text('Tel: +49 123 456789', 20, yPosition);
  
  yPosition += 5;
  pdf.text('E-Mail: info@ihr-unternehmen.de', 20, yPosition);

  // Customer Info (right side)
  const customerX = pageWidth - 80;
  let customerY = yPosition - 20;
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Kunde:', customerX, customerY);
  
  customerY += 5;
  pdf.setFont('helvetica', 'normal');
  pdf.text(order.customer, customerX, customerY);
  
  customerY += 5;
  pdf.text(order.customerEmail, customerX, customerY);
  
  if (order.contactPerson) {
    customerY += 5;
    pdf.text(order.contactPerson, customerX, customerY);
  }
  
  if (order.phone) {
    customerY += 5;
    pdf.text(order.phone, customerX, customerY);
  }

  // Delivery Address
  if (order.deliveryAddress) {
    customerY += 10;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Lieferadresse:', customerX, customerY);
    
    customerY += 5;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${order.deliveryAddress.street} ${order.deliveryAddress.houseNumber}`, customerX, customerY);
    
    customerY += 5;
    pdf.text(`${order.deliveryAddress.zipCode} ${order.deliveryAddress.city}`, customerX, customerY);
    
    customerY += 5;
    pdf.text(order.deliveryAddress.country, customerX, customerY);
  }

  yPosition += 40;

  // Order Info
  pdf.setFont('helvetica', 'bold');
  pdf.text(`Bestelldatum: ${order.date}`, 20, yPosition);
  
  if (type === 'invoice') {
    yPosition += 5;
    pdf.text(`Rechnungsdatum: ${new Date().toLocaleDateString('de-DE')}`, 20, yPosition);
  }

  yPosition += 15;

  // Products Table Header
  pdf.setFont('helvetica', 'bold');
  pdf.text('Pos.', 20, yPosition);
  pdf.text('Artikel', 35, yPosition);
  pdf.text('SKU', 100, yPosition);
  pdf.text('Menge', 130, yPosition);
  pdf.text('Netto (€)', 155, yPosition);
  pdf.text('UmSt. (€)', 180, yPosition);

  // Line under header
  yPosition += 2;
  pdf.line(20, yPosition, pageWidth - 20, yPosition);
  yPosition += 8;

  // Products
  pdf.setFont('helvetica', 'normal');
  let totalNet = 0;
  let totalVat = 0;

  order.products.forEach((productName, index) => {
    const product = products.find(p => p.name === productName);
    if (product) {
      const priceInfo = formatPriceWithVat(product.price);
      totalNet += priceInfo.netAmount;
      totalVat += priceInfo.vatAmount;

      // Check if we need a new page
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.text(`${index + 1}`, 20, yPosition);
      
      // Wrap long product names
      const productLines = pdf.splitTextToSize(productName, 60);
      pdf.text(productLines, 35, yPosition);
      
      pdf.text(product.sku, 100, yPosition);
      pdf.text('1', 130, yPosition);
      pdf.text(priceInfo.netAmount.toFixed(2), 155, yPosition);
      pdf.text(priceInfo.vatAmount.toFixed(2), 180, yPosition);
      
      yPosition += Math.max(5, productLines.length * 5);
    }
  });

  // Totals
  yPosition += 10;
  pdf.line(130, yPosition, pageWidth - 20, yPosition);
  yPosition += 8;

  pdf.setFont('helvetica', 'bold');
  pdf.text('Netto-Gesamtbetrag:', 130, yPosition);
  pdf.text(`€${totalNet.toFixed(2)}`, 180, yPosition);

  yPosition += 6;
  pdf.text('UmSt. 19%:', 130, yPosition);
  pdf.text(`€${totalVat.toFixed(2)}`, 180, yPosition);

  yPosition += 6;
  pdf.line(130, yPosition, pageWidth - 20, yPosition);
  yPosition += 8;

  pdf.setFontSize(12);
  pdf.text('Brutto-Gesamtbetrag:', 130, yPosition);
  pdf.text(`€${order.amount.toFixed(2)}`, 180, yPosition);

  // Footer
  if (type === 'invoice') {
    yPosition += 20;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Zahlbar innerhalb von 14 Tagen ohne Abzug.', 20, yPosition);
    
    yPosition += 5;
    pdf.text('Vielen Dank für Ihr Vertrauen!', 20, yPosition);
  }

  // Save the PDF
  const filename = type === 'invoice' 
    ? `Rechnung_${order.id}_${new Date().toISOString().split('T')[0]}.pdf`
    : `Bestelldetails_${order.id}.pdf`;
    
  pdf.save(filename);
};

export const generateOrderInvoice = (order: PDFOrder, products: PDFProduct[]) => {
  generateOrderPDF(order, products, 'invoice');
};

export const generateOrderDetails = (order: PDFOrder, products: PDFProduct[]) => {
  generateOrderPDF(order, products, 'details');
};