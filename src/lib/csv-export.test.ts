import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { exportProductsToCSV, exportOrdersToCSV } from './csv-export'
import { Product, Order } from '@/types'

// Mock DOM methods
const mockCreateElement = vi.fn()
const mockAppendChild = vi.fn()
const mockRemoveChild = vi.fn()
const mockClick = vi.fn()
const mockCreateObjectURL = vi.fn()

// Store original methods
const originalCreateElement = document.createElement
const originalAppendChild = document.body.appendChild
const originalRemoveChild = document.body.removeChild
const originalCreateObjectURL = URL.createObjectURL
const originalBlob = global.Blob

describe('CSV Export', () => {
  let mockLink: any
  let blobContent: string | null = null

  beforeEach(() => {
    // Setup mock link element
    mockLink = {
      setAttribute: vi.fn(),
      click: mockClick,
      style: {},
      download: ''
    }

    // Mock DOM methods
    document.createElement = mockCreateElement.mockReturnValue(mockLink)
    document.body.appendChild = mockAppendChild
    document.body.removeChild = mockRemoveChild
    URL.createObjectURL = mockCreateObjectURL.mockReturnValue('blob:mock-url')

    // Mock Blob constructor
    global.Blob = vi.fn((content: any[], options: any) => {
      blobContent = content[0]
      return { 
        content, 
        options,
        size: content[0].length,
        type: options.type 
      } as any
    }) as any

    // Clear all mocks
    vi.clearAllMocks()
    blobContent = null
  })

  afterEach(() => {
    // Restore original methods
    document.createElement = originalCreateElement
    document.body.appendChild = originalAppendChild
    document.body.removeChild = originalRemoveChild
    URL.createObjectURL = originalCreateObjectURL
    global.Blob = originalBlob
  })

  describe('exportProductsToCSV', () => {
    const mockProducts: Product[] = [
      {
        id: 1,
        sku: 'HAM001',
        name: 'Jamón Ibérico',
        category: 'Ham',
        price: 89.99,
        stock: 50,
        unit: 'kg',
        status: 'active',
        supplier: 'Iberico Delights',
        description: 'Premium Spanish ham',
        image: '/images/jamon.jpg',
        active: true
      },
      {
        id: 2,
        sku: 'CHE001',
        name: 'Manchego, Cheese',
        category: 'Cheese',
        price: 24.50,
        stock: 0,
        unit: 'piece',
        status: 'out-of-stock',
        supplier: 'La Mancha Farms',
        description: 'Aged sheep cheese',
        image: '/images/manchego.jpg',
        active: false
      }
    ]

    it('creates CSV with correct headers', () => {
      exportProductsToCSV(mockProducts)

      expect(blobContent).toContain('SKU,Name,Kategorie,Preis (€),Lagerbestand,Einheit,Status,Lieferant,Beschreibung')
    })

    it('exports product data correctly', () => {
      exportProductsToCSV(mockProducts)

      // Check first product
      expect(blobContent).toContain('HAM001,"Jamón Ibérico",Ham,89.99,50,kg,active,"Iberico Delights","Premium Spanish ham"')
      
      // Check second product with comma in name
      expect(blobContent).toContain('CHE001,"Manchego, Cheese",Cheese,24.50,0,piece,out-of-stock,"La Mancha Farms","Aged sheep cheese"')
    })

    it('includes BOM for UTF-8', () => {
      exportProductsToCSV(mockProducts)

      expect(blobContent?.startsWith('\uFEFF')).toBe(true)
    })

    it('sets correct blob type', () => {
      exportProductsToCSV(mockProducts)

      const blobCall = vi.mocked(global.Blob).mock.calls[0]
      const options = blobCall[1]

      expect(options.type).toBe('text/csv;charset=utf-8;')
    })

    it('triggers download with correct filename', () => {
      exportProductsToCSV(mockProducts)

      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'produkte.csv')
      expect(mockLink.setAttribute).toHaveBeenCalledWith('href', 'blob:mock-url')
      expect(mockClick).toHaveBeenCalled()
    })

    it('handles empty product list', () => {
      exportProductsToCSV([])

      // Should only contain headers
      const lines = blobContent?.split('\n') || []
      expect(lines).toHaveLength(1)
      expect(lines[0]).toContain('SKU,Name,Kategorie')
    })

    it('cleans up DOM after download', () => {
      exportProductsToCSV(mockProducts)

      expect(mockAppendChild).toHaveBeenCalledWith(mockLink)
      expect(mockRemoveChild).toHaveBeenCalledWith(mockLink)
    })

    it('sets link visibility to hidden', () => {
      exportProductsToCSV(mockProducts)

      expect(mockLink.style.visibility).toBe('hidden')
    })
  })

  describe('exportOrdersToCSV', () => {
    const mockOrders: Order[] = [
      {
        id: 'ORD-001',
        customer: 'Test Company',
        customerEmail: 'test@company.com',
        status: 'pending',
        amount: 199.99,
        date: '15.01.2024',
        items: 3,
        products: ['Product 1', 'Product 2, Special', 'Product 3'],
        shippingAddress: 'Test Street 123, 10115 Berlin'
      },
      {
        id: 'ORD-002',
        customer: 'Another, Company',
        customerEmail: 'another@company.com',
        status: 'delivered',
        amount: 99.50,
        date: '14.01.2024',
        items: 1,
        products: ['Single Product'],
        shippingAddress: undefined
      }
    ]

    it('creates CSV with correct headers', () => {
      exportOrdersToCSV(mockOrders)

      expect(blobContent).toContain('Bestellnummer,Kunde,E-Mail,Status,Betrag (€),Datum,Artikel Anzahl,Produkte,Lieferadresse')
    })

    it('exports order data correctly', () => {
      exportOrdersToCSV(mockOrders)

      // Check first order
      expect(blobContent).toContain('ORD-001,"Test Company",test@company.com,pending,199.99,15.01.2024,3,"Product 1, Product 2, Special, Product 3","Test Street 123, 10115 Berlin"')
      
      // Check second order with missing address
      expect(blobContent).toContain('ORD-002,"Another, Company",another@company.com,delivered,99.50,14.01.2024,1,"Single Product","N/A"')
    })

    it('handles orders with commas in fields', () => {
      exportOrdersToCSV(mockOrders)

      // Customer name with comma should be quoted
      expect(blobContent).toContain('"Another, Company"')
      
      // Products with comma should be quoted
      expect(blobContent).toContain('"Product 1, Product 2, Special, Product 3"')
    })

    it('formats amount with 2 decimal places', () => {
      exportOrdersToCSV(mockOrders)

      expect(blobContent).toContain('199.99')
      expect(blobContent).toContain('99.50')
    })

    it('triggers download with correct filename', () => {
      exportOrdersToCSV(mockOrders)

      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'bestellungen.csv')
    })

    it('handles empty order list', () => {
      exportOrdersToCSV([])

      // Should only contain headers
      const lines = blobContent?.split('\n') || []
      expect(lines).toHaveLength(1)
      expect(lines[0]).toContain('Bestellnummer,Kunde')
    })

    it('handles missing shipping address', () => {
      const orderWithoutAddress: Order = {
        id: 'ORD-003',
        customer: 'No Address Corp',
        customerEmail: 'no@address.com',
        status: 'processing',
        amount: 50.00,
        date: '16.01.2024',
        items: 2,
        products: ['Item 1', 'Item 2']
      }

      exportOrdersToCSV([orderWithoutAddress])

      expect(blobContent).toContain('"N/A"')
    })
  })

  describe('download functionality', () => {
    it('does not attempt download if download is not supported', () => {
      // Mock browser that doesn't support download attribute
      mockLink.download = undefined

      exportProductsToCSV([])

      expect(mockClick).not.toHaveBeenCalled()
      expect(mockAppendChild).not.toHaveBeenCalled()
    })

    it('creates blob URL correctly', () => {
      exportProductsToCSV([])

      expect(URL.createObjectURL).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.any(Array),
          type: 'text/csv;charset=utf-8;'
        })
      )
    })

    it('sets correct attributes on link', () => {
      exportProductsToCSV([])

      expect(mockLink.setAttribute).toHaveBeenCalledWith('href', 'blob:mock-url')
      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'produkte.csv')
    })

    it('creates link element', () => {
      exportProductsToCSV([])

      expect(mockCreateElement).toHaveBeenCalledWith('a')
    })
  })
})