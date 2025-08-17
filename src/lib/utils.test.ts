import { describe, it, expect } from 'vitest'
import { cn } from './utils'

describe('cn utility', () => {
  it('merges class names correctly', () => {
    const result = cn('foo', 'bar')
    expect(result).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    const result = cn('base', true && 'active', false && 'inactive')
    expect(result).toBe('base active')
  })

  it('merges tailwind classes with conflicts', () => {
    const result = cn('px-2', 'px-4')
    expect(result).toBe('px-4')
  })

  it('handles array of classes', () => {
    const result = cn(['foo', 'bar'], 'baz')
    expect(result).toBe('foo bar baz')
  })

  it('handles object syntax', () => {
    const result = cn({
      'text-red-500': true,
      'text-blue-500': false,
      'font-bold': true
    })
    expect(result).toBe('text-red-500 font-bold')
  })

  it('handles empty inputs', () => {
    const result = cn()
    expect(result).toBe('')
  })

  it('handles undefined and null values', () => {
    const result = cn('foo', undefined, null, 'bar')
    expect(result).toBe('foo bar')
  })

  it('merges complex tailwind classes', () => {
    const result = cn(
      'bg-white text-black',
      'bg-red-500 text-white'
    )
    expect(result).toBe('bg-red-500 text-white')
  })

  it('preserves non-conflicting classes', () => {
    const result = cn(
      'px-4 py-2 text-sm',
      'bg-blue-500 hover:bg-blue-600'
    )
    expect(result).toBe('px-4 py-2 text-sm bg-blue-500 hover:bg-blue-600')
  })

  it('handles multiple overlapping utilities', () => {
    const result = cn(
      'p-4 px-6',
      'px-8'
    )
    // twMerge should resolve padding conflicts correctly
    expect(result).toBe('p-4 px-8')
  })

  it('works with template literals', () => {
    const size = 'lg'
    const result = cn('btn', `btn-${size}`)
    expect(result).toBe('btn btn-lg')
  })

  it('handles deeply nested arrays', () => {
    const result = cn(['foo', ['bar', ['baz']]])
    expect(result).toBe('foo bar baz')
  })

  it('handles mixed input types', () => {
    const result = cn(
      'base',
      ['array-class'],
      { 'object-class': true },
      undefined,
      null,
      false,
      'final'
    )
    expect(result).toBe('base array-class object-class final')
  })

  it('handles duplicate classes', () => {
    const result = cn('foo foo bar bar')
    // cn doesn't dedupe, it passes through to clsx/twMerge
    expect(result).toBe('foo foo bar bar')
  })

  it('handles responsive and state modifiers', () => {
    const result = cn(
      'text-sm md:text-base',
      'lg:text-lg hover:text-blue-500'
    )
    expect(result).toBe('text-sm md:text-base lg:text-lg hover:text-blue-500')
  })

  it('correctly merges color utilities', () => {
    const result = cn(
      'text-red-500 bg-red-100',
      'text-blue-500'
    )
    expect(result).toBe('bg-red-100 text-blue-500')
  })

  it('handles arbitrary values', () => {
    const result = cn(
      'top-[117px]',
      'top-[200px]'
    )
    expect(result).toBe('top-[200px]')
  })

  it('preserves important modifiers', () => {
    const result = cn(
      '!text-red-500',
      'text-blue-500'
    )
    // Important modifier should be preserved
    expect(result).toBe('!text-red-500 text-blue-500')
  })

  it('handles whitespace correctly', () => {
    const result = cn(
      '  foo  ',
      '  bar  ',
      '  baz  '
    )
    expect(result).toBe('foo bar baz')
  })
})