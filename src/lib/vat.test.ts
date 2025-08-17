import { describe, it, expect } from 'vitest'
import { formatB2BPrice, calculateTotalVat } from './vat'

describe('VAT Utilities', () => {
  describe('formatB2BPrice', () => {
    it('should format price with net amount and VAT details', () => {
      const result = formatB2BPrice(119) // 119 gross = 100 net + 19 VAT
      
      expect(result).toEqual({
        main: '€100.00',
        sub: 'UmSt. 19%: €19.00',
      })
    })

    it('should handle zero price', () => {
      const result = formatB2BPrice(0)
      
      expect(result).toEqual({
        main: '€0.00',
        sub: 'UmSt. 19%: €0.00',
      })
    })

    it('should handle decimal prices', () => {
      const result = formatB2BPrice(99.99)
      
      expect(result).toEqual({
        main: '€84.03',
        sub: 'UmSt. 19%: €15.96',
      })
    })

    it('should round to 2 decimal places', () => {
      const result = formatB2BPrice(11.90)
      
      expect(result).toEqual({
        main: '€10.00',
        sub: 'UmSt. 19%: €1.90',
      })
    })

    it('should handle large numbers', () => {
      const result = formatB2BPrice(1190000) // 1 million net + VAT
      
      expect(result).toEqual({
        main: '€1000000.00',
        sub: 'UmSt. 19%: €190000.00',
      })
    })

    it('should hide details when showDetailed is false', () => {
      const result = formatB2BPrice(119, false)
      
      expect(result).toEqual({
        main: '€119.00',
        sub: '',
      })
    })
  })

  describe('calculateTotalVat', () => {
    it('should calculate totals for single item', () => {
      const items = [{ price: 119, quantity: 1 }] // 119 gross = 100 net + 19 VAT
      const result = calculateTotalVat(items)
      
      expect(result).toEqual({
        totalNet: 100,
        totalVat: 19,
        totalGross: 119,
      })
    })

    it('should calculate totals for multiple items', () => {
      const items = [
        { price: 59.50, quantity: 2 }, // 119 gross = 100 net + 19 VAT
        { price: 35.70, quantity: 3 }, // 107.10 gross = 90 net + 17.10 VAT
      ]
      const result = calculateTotalVat(items)
      
      // Total gross: (59.50 * 2) + (35.70 * 3) = 119 + 107.10 = 226.10
      // Total net: 100 + 90 = 190
      // Total VAT: 19 + 17.10 = 36.10
      expect(result.totalGross).toBeCloseTo(226.10, 2)
      expect(result.totalNet).toBeCloseTo(190, 2)
      expect(result.totalVat).toBeCloseTo(36.10, 2)
    })

    it('should handle empty items array', () => {
      const items: { price: number; quantity: number }[] = []
      const result = calculateTotalVat(items)
      
      expect(result).toEqual({
        totalNet: 0,
        totalVat: 0,
        totalGross: 0,
      })
    })

    it('should handle zero quantities', () => {
      const items = [
        { price: 100, quantity: 0 },
        { price: 50, quantity: 0 },
      ]
      const result = calculateTotalVat(items)
      
      expect(result).toEqual({
        totalNet: 0,
        totalVat: 0,
        totalGross: 0,
      })
    })

    it('should handle negative prices', () => {
      const items = [{ price: -119, quantity: 1 }]
      const result = calculateTotalVat(items)
      
      expect(result).toEqual({
        totalNet: -100,
        totalVat: -19,
        totalGross: -119,
      })
    })

    it('should handle decimal quantities', () => {
      const items = [{ price: 11.90, quantity: 2.5 }] // 11.90 * 2.5 = 29.75 gross
      const result = calculateTotalVat(items)
      
      // 29.75 gross = 25 net + 4.75 VAT
      expect(result.totalGross).toBe(29.75)
      expect(result.totalNet).toBeCloseTo(25, 2)
      expect(result.totalVat).toBeCloseTo(4.75, 2)
    })

    it('should accumulate VAT calculations correctly', () => {
      const items = [
        { price: 1.19, quantity: 1 }, // 1.19 gross = 1 net + 0.19 VAT
        { price: 2.38, quantity: 1 }, // 2.38 gross = 2 net + 0.38 VAT
      ]
      const result = calculateTotalVat(items)
      
      // Total: 3.57 gross = 3 net + 0.57 VAT
      expect(result.totalGross).toBe(3.57)
      expect(result.totalNet).toBeCloseTo(3, 2)
      expect(result.totalVat).toBeCloseTo(0.57, 2)
    })
  })
})