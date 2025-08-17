import { describe, it, expect } from 'vitest'
import {
  LANGUAGE_MAP,
  COUNTRY_MAP,
  LANGUAGE_CODE_TO_ID,
  COUNTRY_NAME_TO_ID,
  type LanguageId,
  type CountryId,
  type LanguageCode,
  type CountryName
} from './constants'

describe('Constants', () => {
  describe('LANGUAGE_MAP', () => {
    it('contains all language mappings', () => {
      expect(LANGUAGE_MAP).toEqual({
        1: 'de',
        2: 'en',
        3: 'es',
        4: 'fr'
      })
    })

    it('has correct number of languages', () => {
      expect(Object.keys(LANGUAGE_MAP)).toHaveLength(4)
    })

    it('maps to valid language codes', () => {
      expect(LANGUAGE_MAP[1]).toBe('de')
      expect(LANGUAGE_MAP[2]).toBe('en')
      expect(LANGUAGE_MAP[3]).toBe('es')
      expect(LANGUAGE_MAP[4]).toBe('fr')
    })
  })

  describe('COUNTRY_MAP', () => {
    it('contains all country mappings', () => {
      expect(COUNTRY_MAP).toEqual({
        1: 'Germany',
        2: 'Other',
        3: 'France',
        4: 'Spain'
      })
    })

    it('has correct number of countries', () => {
      expect(Object.keys(COUNTRY_MAP)).toHaveLength(4)
    })

    it('maps to valid country names', () => {
      expect(COUNTRY_MAP[1]).toBe('Germany')
      expect(COUNTRY_MAP[2]).toBe('Other')
      expect(COUNTRY_MAP[3]).toBe('France')
      expect(COUNTRY_MAP[4]).toBe('Spain')
    })
  })

  describe('LANGUAGE_CODE_TO_ID', () => {
    it('contains reverse language mappings', () => {
      expect(LANGUAGE_CODE_TO_ID).toEqual({
        'de': 1,
        'en': 2,
        'es': 3,
        'fr': 4
      })
    })

    it('matches LANGUAGE_MAP in reverse', () => {
      Object.entries(LANGUAGE_MAP).forEach(([id, code]) => {
        expect(LANGUAGE_CODE_TO_ID[code as LanguageCode]).toBe(Number(id))
      })
    })

    it('has same number of entries as LANGUAGE_MAP', () => {
      expect(Object.keys(LANGUAGE_CODE_TO_ID)).toHaveLength(
        Object.keys(LANGUAGE_MAP).length
      )
    })
  })

  describe('COUNTRY_NAME_TO_ID', () => {
    it('contains reverse country mappings', () => {
      expect(COUNTRY_NAME_TO_ID).toEqual({
        'Germany': 1,
        'Other': 2,
        'France': 3,
        'Spain': 4
      })
    })

    it('matches COUNTRY_MAP in reverse', () => {
      Object.entries(COUNTRY_MAP).forEach(([id, name]) => {
        expect(COUNTRY_NAME_TO_ID[name as CountryName]).toBe(Number(id))
      })
    })

    it('has same number of entries as COUNTRY_MAP', () => {
      expect(Object.keys(COUNTRY_NAME_TO_ID)).toHaveLength(
        Object.keys(COUNTRY_MAP).length
      )
    })
  })

  describe('Type safety', () => {
    it('ensures language IDs are numbers 1-4', () => {
      const validIds: LanguageId[] = [1, 2, 3, 4]
      validIds.forEach(id => {
        expect(LANGUAGE_MAP[id]).toBeDefined()
      })
    })

    it('ensures country IDs are numbers 1-4', () => {
      const validIds: CountryId[] = [1, 2, 3, 4]
      validIds.forEach(id => {
        expect(COUNTRY_MAP[id]).toBeDefined()
      })
    })

    it('ensures language codes are valid', () => {
      const validCodes: LanguageCode[] = ['de', 'en', 'es', 'fr']
      validCodes.forEach(code => {
        expect(LANGUAGE_CODE_TO_ID[code]).toBeDefined()
      })
    })

    it('ensures country names are valid', () => {
      const validNames: CountryName[] = ['Germany', 'Other', 'France', 'Spain']
      validNames.forEach(name => {
        expect(COUNTRY_NAME_TO_ID[name]).toBeDefined()
      })
    })
  })

  describe('Consistency checks', () => {
    it('all mappings are bidirectional for languages', () => {
      // Forward then reverse should give same value
      Object.entries(LANGUAGE_MAP).forEach(([id, code]) => {
        const numId = Number(id) as LanguageId
        expect(LANGUAGE_CODE_TO_ID[LANGUAGE_MAP[numId]]).toBe(numId)
      })

      // Reverse then forward should give same value
      Object.entries(LANGUAGE_CODE_TO_ID).forEach(([code, id]) => {
        expect(LANGUAGE_MAP[id]).toBe(code)
      })
    })

    it('all mappings are bidirectional for countries', () => {
      // Forward then reverse should give same value
      Object.entries(COUNTRY_MAP).forEach(([id, name]) => {
        const numId = Number(id) as CountryId
        expect(COUNTRY_NAME_TO_ID[COUNTRY_MAP[numId]]).toBe(numId)
      })

      // Reverse then forward should give same value
      Object.entries(COUNTRY_NAME_TO_ID).forEach(([name, id]) => {
        expect(COUNTRY_MAP[id]).toBe(name)
      })
    })

    it('no duplicate values in LANGUAGE_MAP', () => {
      const values = Object.values(LANGUAGE_MAP)
      const uniqueValues = new Set(values)
      expect(uniqueValues.size).toBe(values.length)
    })

    it('no duplicate values in COUNTRY_MAP', () => {
      const values = Object.values(COUNTRY_MAP)
      const uniqueValues = new Set(values)
      expect(uniqueValues.size).toBe(values.length)
    })
  })

  describe('Const assertions', () => {
    it('objects are readonly at compile time', () => {
      // TypeScript will enforce this at compile time
      // const assertion doesn't freeze objects at runtime
      expect(Object.isFrozen(LANGUAGE_MAP)).toBe(false)
      
      // Note: At runtime, objects can still be modified
      // TypeScript's const assertion only provides compile-time protection
      // We rely on TypeScript to prevent modifications in the actual code
    })
  })

  describe('European focus', () => {
    it('includes major European languages', () => {
      const europeanLanguages = ['de', 'en', 'es', 'fr']
      europeanLanguages.forEach(lang => {
        expect(Object.values(LANGUAGE_MAP)).toContain(lang)
      })
    })

    it('includes major European countries', () => {
      const europeanCountries = ['Germany', 'France', 'Spain']
      europeanCountries.forEach(country => {
        expect(Object.values(COUNTRY_MAP)).toContain(country)
      })
    })

    it('has Other option for non-listed countries', () => {
      expect(Object.values(COUNTRY_MAP)).toContain('Other')
    })
  })
})