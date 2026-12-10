import { describe, expect, it } from 'vitest'
import { evaluateLocally, getSubjectsForCourse, subjectLabel } from './courses'
import type { StudentSubmission } from '../types/student'

function submissionFor(course: string, mark: number, qualifiedExam: 'JEE' | 'NEET' | null = null): StudentSubmission {
  const marks = Object.fromEntries(getSubjectsForCourse(course).map((subject) => [subject, mark]))
  return {
    studentName: 'Jane Doe',
    age: 18,
    gender: 'Female',
    marks,
    qualification_exam: { JEE: qualifiedExam === 'JEE', NEET: qualifiedExam === 'NEET' },
    desired_course: course,
  }
}

describe('local eligibility evaluation', () => {
  it('uses the confirmed six named subjects for each course category', () => {
    expect(getSubjectsForCourse('Computer Science Engineering').map((subject) => subjectLabel[subject])).toEqual([
      'Physics', 'Chemistry', 'Mathematics', 'English', 'Computer Science', 'Information Technology',
    ])
    expect(getSubjectsForCourse('MBBS').map((subject) => subjectLabel[subject])).toEqual([
      'Physics', 'Chemistry', 'Biology', 'English', 'Mathematics', 'Psychology',
    ])
    expect(getSubjectsForCourse('B.Com (Bachelor of Commerce)').map((subject) => subjectLabel[subject])).toEqual([
      'Accountancy', 'Business Studies', 'Economics', 'English', 'Mathematics', 'Business Mathematics',
    ])
    expect(getSubjectsForCourse('BA in History').map((subject) => subjectLabel[subject])).toEqual([
      'History', 'Political Science', 'Geography', 'Psychology', 'Sociology', 'English',
    ])
  })

  it('accepts and rejects Engineering applications at the exact cutoff boundary', () => {
    expect(evaluateLocally(submissionFor('Computer Science Engineering', 75, 'JEE')).eligible).toBe(true)
    const belowCutoff = evaluateLocally(submissionFor('Computer Science Engineering', 74, 'JEE'))
    expect(belowCutoff.eligible).toBe(false)
    expect(belowCutoff.reason).toContain('75%')
  })

  it('requires the relevant entrance exam for Engineering and Medicine', () => {
    expect(evaluateLocally(submissionFor('Mechanical Engineering', 90)).reason).toContain('JEE')
    expect(evaluateLocally(submissionFor('MBBS', 90)).reason).toContain('NEET')
  })

  it('applies the Medicine course cutoff to its required subjects', () => {
    expect(evaluateLocally(submissionFor('MBBS', 85, 'NEET')).eligible).toBe(true)
    expect(evaluateLocally(submissionFor('MBBS', 84, 'NEET')).eligible).toBe(false)
  })

  it('checks Commerce and Humanities required subjects without adding a cutoff', () => {
    expect(evaluateLocally(submissionFor('B.Com (Bachelor of Commerce)', 35)).eligible).toBe(true)
    const incomplete = submissionFor('BA in Psychology', 80)
    delete incomplete.marks.Psychology
    expect(evaluateLocally(incomplete).reason).toContain('Psychology')
  })

  it('returns up to three eligible alternative courses', () => {
    const result = evaluateLocally(submissionFor('Computer Science Engineering', 70, 'JEE'))
    expect(result.recommendations).toEqual([
      'Mechanical Engineering',
      'Electrical Engineering',
      'Civil Engineering',
    ])
  })

  it('rejects marks below the backend minimum during local fallback', () => {
    const invalid = submissionFor('Computer Science Engineering', 34, 'JEE')
    expect(() => evaluateLocally(invalid)).toThrow('between 35 and 100')
  })
})
