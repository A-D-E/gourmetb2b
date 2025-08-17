import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateOrderPDF, generateOrderInvoice, generateOrderDetails } from './pdf-export'
import { PDFOrder, PDFProduct } from '@/types'
import jsPDF from 'jspdf'

// Mock jsPDF
vi.mock('jspdf', () => {
  const mockPDF = {
    setFontSize: vi.fn(),
    setFont: vi.fn(),
    text: vi.fn(),
    line: vi.fn(),
    addPage: vi.fn(),
    splitTextToSize: vi.fn().mockReturnValue(['Mocked Product Name']),
    save: vi.fn(),
    internal: {
      pageSize: {
        width: 210,
        height: 297
      }
    }
  }
  
  return {
    default: vi.fn(() => mockPDF)
  }
})

// Mock VAT calculation
vi.mock('./vat', () => ({
  formatPriceWithVat: vi.fn((price: number) => ({
    grossAmount: price * 1.19,
    netAmount: price,
    vatAmount: price * 0.19
  }))
}))

describe('PDF Export', () => {
  const mockOrder: PDFOrder = {
    id: 'ORD-001',
    customer: 'Test Company GmbH',
    customerEmail: 'test@company.com',
    amount: 119.00,
    status: 'pending',
    date: '15.01.2024',
    items: 1,
    products: ['Premium Product'],
    contactPerson: 'John Doe',
    phone: '+49 123 456789',
    deliveryAddress: {
      street: 'Test Street',
      houseNumber: '123',
      zipCode: '12345',
      city: 'Berlin',
      country: 'Germany'
    },
    paymentMethod: 'invoice'
  }

  const mockProducts: PDFProduct[] = [
    {
      id: 1,
      name: 'Premium Product',
      price: 100.00,
      sku: 'PRD001',
      stock: 50,
      category: 'Test'
    }
  ]

  let mockPDF: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockPDF = new jsPDF()
  })

  describe('generateOrderPDF', () => {
    it('creates PDF with correct details title', () => {
      generateOrderPDF(mockOrder, mockProducts, 'details')

      expect(mockPDF.text).toHaveBeenCalledWith(
        'BESTELLDETAILS',
        105,
        20,
        { align: 'center' }
      )
    })

    it('creates PDF with correct invoice title', () => {
      generateOrderPDF(mockOrder, mockProducts, 'invoice')

      expect(mockPDF.text).toHaveBeenCalledWith(
        'RECHNUNG',
        105,
        20,
        { align: 'center' }
      )
    })

    it('includes order number', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith(
        'Bestellnummer: ORD-001',
        105,
        35,
        { align: 'center' }
      )
    })

    it('includes company information', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('Ihr Unternehmen GmbH', 20, 55)
      expect(mockPDF.text).toHaveBeenCalledWith('Musterstraße 123', 20, 60)
      expect(mockPDF.text).toHaveBeenCalledWith('12345 Musterstadt', 20, 65)
      expect(mockPDF.text).toHaveBeenCalledWith('Tel: +49 123 456789', 20, 70)
      expect(mockPDF.text).toHaveBeenCalledWith('E-Mail: info@ihr-unternehmen.de', 20, 75)
    })

    it('includes customer information', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('Kunde:', 130, 55)
      expect(mockPDF.text).toHaveBeenCalledWith('Test Company GmbH', 130, 60)
      expect(mockPDF.text).toHaveBeenCalledWith('test@company.com', 130, 65)
      expect(mockPDF.text).toHaveBeenCalledWith('John Doe', 130, 70)
      expect(mockPDF.text).toHaveBeenCalledWith('+49 123 456789', 130, 75)
    })

    it('includes delivery address', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('Lieferadresse:', 130, 85)
      expect(mockPDF.text).toHaveBeenCalledWith('Test Street 123', 130, 90)
      expect(mockPDF.text).toHaveBeenCalledWith('12345 Berlin', 130, 95)
      expect(mockPDF.text).toHaveBeenCalledWith('Germany', 130, 100)
    })

    it('includes order date', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('Bestelldatum: 15.01.2024', 20, 115)
    })

    it('includes invoice date for invoice type', () => {
      const mockDate = new Date('2024-01-20')
      vi.setSystemTime(mockDate)

      generateOrderPDF(mockOrder, mockProducts, 'invoice')

      expect(mockPDF.text).toHaveBeenCalledWith(
        'Rechnungsdatum: 20.1.2024',
        20,
        120
      )

      vi.useRealTimers()
    })

    it('creates products table header', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('Pos.', 20, 130)
      expect(mockPDF.text).toHaveBeenCalledWith('Artikel', 35, 130)
      expect(mockPDF.text).toHaveBeenCalledWith('SKU', 100, 130)
      expect(mockPDF.text).toHaveBeenCalledWith('Menge', 130, 130)
      expect(mockPDF.text).toHaveBeenCalledWith('Netto (€)', 155, 130)
      expect(mockPDF.text).toHaveBeenCalledWith('UmSt. (€)', 180, 130)
    })

    it('draws header line', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.line).toHaveBeenCalledWith(20, 132, 190, 132)
    })

    it('includes product information', () => {
      generateOrderPDF(mockOrder, mockProducts)

      expect(mockPDF.text).toHaveBeenCalledWith('1', 20, 140)
      expect(mockPDF.text).toHaveBeenCalledWith(['Mocked Product Name'], 35, 140)
      expect(mockPDF.text).toHaveBeenCalledWith('PRD001', 100, 140)
      expect(mockPDF.text).toHaveBeenCalledWith('1', 130, 140)
      expect(mockPDF.text).toHaveBeenCalledWith('100.00', 155, 140)
      expect(mockPDF.text).toHaveBeenCalledWith('19.00', 180, 140)
    })

    it('calculates and displays totals', () => {
      generateOrderPDF(mockOrder, mockProducts)

      // Check for totals
      expect(mockPDF.text).toHaveBeenCalledWith('Netto-Gesamtbetrag:', 130, 163)
      expect(mockPDF.text).toHaveBeenCalledWith('€100.00', 180, 163)
      
      expect(mockPDF.text).toHaveBeenCalledWith('UmSt. 19%:', 130, 169)
      expect(mockPDF.text).toHaveBeenCalledWith('€19.00', 180, 169)
      
      expect(mockPDF.text).toHaveBeenCalledWith('Brutto-Gesamtbetrag:', 130, 183)
      expect(mockPDF.text).toHaveBeenCalledWith('€119.00', 180, 183)
    })

    it('includes invoice footer for invoice type', () => {
      generateOrderPDF(mockOrder, mockProducts, 'invoice')

      expect(mockPDF.text).toHaveBeenCalledWith(
        'Zahlbar innerhalb von 14 Tagen ohne Abzug.',
        20,
        208
      )
      expect(mockPDF.text).toHaveBeenCalledWith(
        'Vielen Dank für Ihr Vertrauen!',
        20,
        213
      )
    })

    it('saves PDF with correct filename for details', () => {
      generateOrderPDF(mockOrder, mockProducts, 'details')

      expect(mockPDF.save).toHaveBeenCalledWith('Bestelldetails_ORD-001.pdf')
    })

    it('saves PDF with correct filename for invoice', () => {
      const mockDate = new Date('2024-01-20')
      vi.setSystemTime(mockDate)

      generateOrderPDF(mockOrder, mockProducts, 'invoice')

      expect(mockPDF.save).toHaveBeenCalledWith('Rechnung_ORD-001_2024-01-20.pdf')

      vi.useRealTimers()
    })

    it('handles missing optional fields', () => {
      const orderWithoutOptionals: PDFOrder = {
        ...mockOrder,
        contactPerson: undefined,
        phone: undefined,
        deliveryAddress: undefined
      }

      generateOrderPDF(orderWithoutOptionals, mockProducts)

      // Should still generate PDF without errors
      expect(mockPDF.save).toHaveBeenCalled()
    })

    it('handles multiple products', () => {
      const multipleProducts = [
        ...mockProducts,
        {
          id: 2,
          name: 'Another Product',
          price: 50.00,
          sku: 'PRD002',
          stock: 100,
          category: 'Test'
        }
      ]

      const orderWithMultiple = {
        ...mockOrder,
        products: ['Premium Product', 'Another Product'],
        items: 2,
        amount: 178.50
      }

      generateOrderPDF(orderWithMultiple, multipleProducts)

      // Should include both products
      expect(mockPDF.text).toHaveBeenCalledWith('1', 20, 140)
      expect(mockPDF.text).toHaveBeenCalledWith('2', 20, 145)
    })

    it('adds new page when content exceeds page height', () => {
      // Create order with many products
      const manyProducts = Array(50).fill(mockProducts[0]).map((p, i) => ({
        ...p,
        id: i,
        name: `Product ${i}`,
        sku: `PRD${i.toString().padStart(3, '0')}`
      }))

      const bigOrder = {
        ...mockOrder,
        products: manyProducts.map(p => p.name),
        items: manyProducts.length
      }

      generateOrderPDF(bigOrder, manyProducts)

      expect(mockPDF.addPage).toHaveBeenCalled()
    })

    it('wraps long product names', () => {
      const longNameProduct = {
        ...mockProducts[0],
        name: 'This is a very long product name that should be wrapped to fit in the PDF'
      }

      const orderWithLongName = {
        ...mockOrder,
        products: [longNameProduct.name]
      }

      generateOrderPDF(orderWithLongName, [longNameProduct])

      expect(mockPDF.splitTextToSize).toHaveBeenCalledWith(longNameProduct.name, 60)
    })
  })

  describe('generateOrderInvoice', () => {
    it('calls generateOrderPDF with invoice type', () => {
      generateOrderInvoice(mockOrder, mockProducts)

      // Should create invoice
      expect(mockPDF.text).toHaveBeenCalledWith(
        'RECHNUNG',
        105,
        20,
        { align: 'center' }
      )
      expect(mockPDF.save).toHaveBeenCalledWith(expect.stringContaining('Rechnung_'))
    })
  })

  describe('generateOrderDetails', () => {
    it('calls generateOrderPDF with details type', () => {
      generateOrderDetails(mockOrder, mockProducts)

      // Should create details
      expect(mockPDF.text).toHaveBeenCalledWith(
        'BESTELLDETAILS',
        105,
        20,
        { align: 'center' }
      )
      expect(mockPDF.save).toHaveBeenCalledWith(expect.stringContaining('Bestelldetails_'))
    })
  })

  describe('font management', () => {
    it('uses correct fonts for different sections', () => {
      generateOrderPDF(mockOrder, mockProducts)

      // Title should be bold
      expect(mockPDF.setFont).toHaveBeenCalledWith('helvetica', 'bold')
      
      // Normal text should use normal font
      expect(mockPDF.setFont).toHaveBeenCalledWith('helvetica', 'normal')
      
      // Different font sizes
      expect(mockPDF.setFontSize).toHaveBeenCalledWith(20) // Title
      expect(mockPDF.setFontSize).toHaveBeenCalledWith(12) // Subtitles
      expect(mockPDF.setFontSize).toHaveBeenCalledWith(10) // Body text
    })
  })

  describe('lines and separators', () => {
    it('draws all required lines', () => {
      generateOrderPDF(mockOrder, mockProducts)

      // Header line
      expect(mockPDF.line).toHaveBeenCalledWith(20, 132, 190, 132)
      
      // Totals lines
      expect(mockPDF.line).toHaveBeenCalledWith(130, 155, 190, 155)
      expect(mockPDF.line).toHaveBeenCalledWith(130, 175, 190, 175)
    })
  })
})