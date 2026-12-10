export type Gender = 'Male' | 'Female' | 'Other'

export type Subject =
  | 'Physics'
  | 'Chemistry'
  | 'Math'
  | 'Biology'
  | 'English'
  | 'Computer Science'
  | 'Information Technology'
  | 'Accountancy'
  | 'Business Studies'
  | 'Business Mathematics'
  | 'Economics'
  | 'History'
  | 'Political Science'
  | 'Geography'
  | 'Psychology'
  | 'Sociology'

export type StudentSubmission = {
  studentName: string
  age: number
  gender: Gender
  marks: Record<string, number>
  qualification_exam: Record<'JEE' | 'NEET', boolean>
  desired_course: string
}

export type EligibilityResult = {
  id?: number | string
  eligible: boolean
  studentName: string
  course: string
  percentage?: number
  reason: string
  recommendations: string[]
  submittedAt: string
  source?: 'api' | 'demo'
}

export type HistoryRecord = {
  id: number | string
  studentName: string
  course: string
  eligible: boolean
  percentage?: number
  submittedAt: string
}
