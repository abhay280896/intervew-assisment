import {
  courseRules,
  getSubjectsForCategory,
  type CourseCategory,
} from '../../data/courses'
import type {
  Gender,
  StudentSubmission,
  Subject,
} from '../../types/student'

export type StudentAssessmentFormValues = {
  studentName: string
  age: number | undefined
  gender: Gender | ''
  category: CourseCategory | ''
  desiredCourse: string
  jeeQualified: '' | 'yes' | 'no'
  neetQualified: '' | 'yes' | 'no'
  marks: Partial<Record<Subject, number>>
}

export const initialAssessmentValues: StudentAssessmentFormValues = {
  studentName: '',
  age: undefined,
  gender: '',
  category: '',
  desiredCourse: '',
  jeeQualified: '',
  neetQualified: '',
  marks: {},
}

export type SubmissionIssue = {
  field: 'age' | 'gender' | 'category' | 'desiredCourse' | 'marks' | 'jeeQualified' | 'neetQualified'
  message: string
}

export type SubmissionBuildResult =
  | { success: true; submission: StudentSubmission }
  | { success: false; issue: SubmissionIssue }

function isGender(value: string): value is Gender {
  return value === 'Male' || value === 'Female' || value === 'Other'
}

export function buildStudentSubmission(
  values: StudentAssessmentFormValues,
): SubmissionBuildResult {
  if (typeof values.age !== 'number' || !Number.isFinite(values.age)) {
    return { success: false, issue: { field: 'age', message: 'Age is required.' } }
  }
  if (!isGender(values.gender)) {
    return { success: false, issue: { field: 'gender', message: 'Select a gender.' } }
  }
  if (!values.category) {
    return { success: false, issue: { field: 'category', message: 'Select a course category.' } }
  }

  const course = courseRules[values.desiredCourse]
  if (!course || course.category !== values.category) {
    return {
      success: false,
      issue: { field: 'desiredCourse', message: 'Select a course from the chosen category.' },
    }
  }

  if (course.exam === 'JEE' && values.jeeQualified === '') {
    return {
      success: false,
      issue: { field: 'jeeQualified', message: 'Select Yes or No for JEE Qualified.' },
    }
  }
  if (course.exam === 'NEET' && values.neetQualified === '') {
    return {
      success: false,
      issue: { field: 'neetQualified', message: 'Select Yes or No for NEET Qualified.' },
    }
  }

  const marks: Record<string, number> = {}
  for (const subject of getSubjectsForCategory(values.category)) {
    const mark = values.marks[subject]
    if (typeof mark !== 'number' || !Number.isFinite(mark) || mark < 0 || mark > 100) {
      return {
        success: false,
        issue: { field: 'marks', message: `Enter a valid mark for ${subject}.` },
      }
    }
    marks[subject] = mark
  }

  return {
    success: true,
    submission: {
      studentName: values.studentName.trim(),
      age: values.age,
      gender: values.gender,
      marks,
      qualification_exam: {
        JEE: values.jeeQualified === 'yes',
        NEET: values.neetQualified === 'yes',
      },
      desired_course: values.desiredCourse,
    },
  }
}
