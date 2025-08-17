// CSV Export Utilities
import { Product, Order } from '@/types';

export const exportProductsToCSV = (products: Product[]) => {
  const headers = [
    'SKU',
    'Name',
    'Kategorie',
    'Preis (€)',
    'Lagerbestand',
    'Einheit',
    'Status',
    'Lieferant',
    'Beschreibung'
  ];

  const csvContent = [
    headers.join(','),
    ...products.map(product => [
      product.sku,
      `"${product.name}"`,
      product.category,
      product.price.toFixed(2),
      product.stock,
      product.unit,
      product.status,
      `"${product.supplier}"`,
      `"${product.description}"`
    ].join(','))
  ].join('\n');

  downloadCSV(csvContent, 'produkte.csv');
};

export const exportOrdersToCSV = (orders: Order[]) => {
  const headers = [
    'Bestellnummer',
    'Kunde',
    'E-Mail',
    'Status',
    'Betrag (€)',
    'Datum',
    'Artikel Anzahl',
    'Produkte',
    'Lieferadresse'
  ];

  const csvContent = [
    headers.join(','),
    ...orders.map(order => [
      order.id,
      `"${order.customer}"`,
      order.customerEmail,
      order.status,
      order.amount.toFixed(2),
      order.date,
      order.items,
      `"${order.products.join(', ')}"`,
      `"${order.shippingAddress || 'N/A'}"`
    ].join(','))
  ].join('\n');

  downloadCSV(csvContent, 'bestellungen.csv');
};

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};