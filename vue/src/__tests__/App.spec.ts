import { describe, expect, it } from 'vitest'
import { savedLabel } from '@/domain/text'

describe('rótulos', () => {
  it('pluraliza candidaturas salvas', () => {
    expect(savedLabel(1)).toBe('1 salva')
    expect(savedLabel(4)).toBe('4 salvas')
  })
})
