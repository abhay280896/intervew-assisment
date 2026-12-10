import { describe, expect, it } from 'vitest'
import { buildStudentSubmission } from './model'
import type { StudentAssessmentFormValues } from './model'

const validValues: StudentAssessmentFormValues = {
  studentName: '  Jane Doe  ',
  age: 18,
  gender: 'Female',
  category: 'Engineering',
  desiredCourse: 'Computer Science Engineering',
  jeeQualified: 'yes',
  neetQualified: 'no',
  marks: {
    Physics: 90,
    Chemistry: 88,
    Math: 92,
    English: 85,
    'Computer Science': 90,
    'Information Technology': 86,
  },
}

describe('assessment submission model', () => {
  it('creates a normalized backend submission for the selected category', () => {
    const result = buildStudentSubmission(validValues)

    expect(result).toEqual({
      success: true,
      submission: {
        studentName: 'Jane Doe',
        age: 18,
        gender: 'Female',
        marks: {
          Physics: 90,
          Chemistry: 88,
          Math: 92,
          English: 85,
          'Computer Science': 90,
          'Information Technology': 86,
        },
        qualification_exam: { JEE: true, NEET: false },
        desired_course: 'Computer Science Engineering',
      },
    })
  })

  it('rejects a course that does not belong to the selected category', () => {
    const result = buildStudentSubmission({
      ...validValues,
      category: 'Medicine',
    })

    expect(result).toEqual({
      success: false,
      issue: {
        field: 'desiredCourse',
        message: 'Select a course from the chosen category.',
      },
    })
  })

  it('rejects a missing mark rather than sending an incomplete payload', () => {
    const result = buildStudentSubmission({
      ...validValues,
      marks: { Physics: 90 },
    })

    expect(result).toEqual({
      success: false,
      issue: {
        field: 'marks',
        message: 'Enter a valid mark for Chemistry.',
      },
    })
  })
})
