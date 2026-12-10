import { describe, expect, it } from 'vitest'
import { validateStudentAge, validateStudentName, validateSubjectMark } from './validation'

describe('student form validators', () => {
  it('accepts names containing only letters and spaces', () => {
    expect(validateStudentName('Jane Doe')).toBe(true)
    expect(validateStudentName('Jane Doe2')).toBe('Use alphabets and spaces only.')
    expect(validateStudentName('   ')).toBe('Student name is required.')
  })

  it('accepts ages 17 through 25 and rejects out-of-range or fractional values', () => {
    expect(validateStudentAge(17)).toBe(true)
    expect(validateStudentAge(25)).toBe(true)
    expect(validateStudentAge(undefined)).toBe('Age is required.')
    expect(validateStudentAge(16)).not.toBe(true)
    expect(validateStudentAge(26)).not.toBe(true)
    expect(validateStudentAge(18.5)).not.toBe(true)
  })

  it('accepts subject marks from 0 to 100 and rejects invalid values', () => {
    expect(validateSubjectMark(0)).toBe(true)
    expect(validateSubjectMark(100)).toBe(true)
    expect(validateSubjectMark(-1)).not.toBe(true)
    expect(validateSubjectMark(101)).not.toBe(true)
    expect(validateSubjectMark(undefined)).toBe('Subject marks are required.')
    expect(validateSubjectMark(Number.NaN)).not.toBe(true)
  })
})
