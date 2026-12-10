import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const apiMocks = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => apiMocks),
    isAxiosError: (error: unknown) => typeof error === 'object' && error !== null && 'isAxiosError' in error,
  },
}))

import { checkEligibility, getSubmissionHistory } from './studentsApi'
import type { StudentSubmission } from '../types/student'

function createStorage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
    clear: () => values.clear(),
  }
}

const submission: StudentSubmission = {
  studentName: 'Jane Doe',
  age: 18,
  gender: 'Female',
  marks: {
    Physics: 90,
    Chemistry: 88,
    Math: 92,
    Biology: 87,
    English: 85,
    'Computer Science': 90,
  },
  qualification_exam: { JEE: true, NEET: false },
  desired_course: 'Computer Science Engineering',
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('localStorage', createStorage())
  vi.stubGlobal('sessionStorage', createStorage())
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('student API adapter', () => {
  it('sends the supplied backend request shape and normalizes its response', async () => {
    apiMocks.post.mockResolvedValue({
      data: {
        status: 'eligible',
        student_name: 'Jane Doe',
        desired_course: 'Computer Science Engineering',
        percentage: 90,
        message: 'Student is eligible for the desired course',
      },
    })

    const result = await checkEligibility(submission)
    expect(apiMocks.post).toHaveBeenCalledWith('/check-eligibility', {
      name: 'Jane Doe',
      age: 18,
      gender: 'Female',
      marks: submission.marks,
      qualification_exam: { JEE: true },
      desired_course: 'Computer Science Engineering',
    })
    expect(result).toMatchObject({ eligible: true, course: 'Computer Science Engineering', percentage: 90, source: 'api' })
  })

  it('surfaces backend validation messages instead of silently mocking them', async () => {
    apiMocks.post.mockResolvedValue({ data: { status: 'error', message: 'Marks for Physics must be between 35 and 100' } })
    await expect(checkEligibility(submission)).rejects.toThrow('Marks for Physics must be between 35 and 100')
  })

  it('rejects malformed eligibility payloads without using the local evaluator', async () => {
    apiMocks.post.mockResolvedValue({ data: { status: 'eligible', message: 42 } })
    await expect(checkEligibility(submission)).rejects.toThrow(
      'The eligibility service returned an invalid result message.',
    )
    expect(apiMocks.post).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('eligibility-history')).toBeNull()
  })

  it('uses the local evaluator only when the API is unavailable', async () => {
    apiMocks.post.mockRejectedValue({ isAxiosError: true, code: 'ERR_NETWORK' })
    const result = await checkEligibility(submission)
    expect(result).toMatchObject({ eligible: true, source: 'demo' })
    expect(JSON.parse(localStorage.getItem('eligibility-history') || '[]')).toHaveLength(1)
  })

  it('uses browser storage as the database in production without an API URL', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('VITE_API_BASE_URL', '')
    vi.stubEnv('VITE_DATA_MODE', '')

    const result = await checkEligibility(submission)
    const history = await getSubmissionHistory()

    expect(result.source).toBe('demo')
    expect(history).toMatchObject({ source: 'demo', records: [{ studentName: 'Jane Doe' }] })
    expect(apiMocks.post).not.toHaveBeenCalled()
    expect(apiMocks.get).not.toHaveBeenCalled()
  })

  it('maps the backend submission history schema', async () => {
    apiMocks.get.mockResolvedValue({
      data: {
        status: 'success',
        count: 1,
        data: [{
          id: 8,
          student_name: 'Jane Doe',
          desired_course: 'Computer Science Engineering',
          eligibility_status: 'eligible',
          percentage: 90,
          created_at: '2026-12-09T10:00:00Z',
        }],
      },
    })
    const result = await getSubmissionHistory()
    expect(apiMocks.get).toHaveBeenCalledWith('/eligibility-results')
    expect(result.records[0]).toMatchObject({ id: 8, studentName: 'Jane Doe', eligible: true, percentage: 90 })
  })

  it('rejects malformed history records instead of returning partial records', async () => {
    apiMocks.get.mockResolvedValue({
      data: {
        status: 'success',
        data: [{ id: 8, student_name: 'Jane Doe', desired_course: 'Engineering', eligibility_status: 'unknown' }],
      },
    })
    await expect(getSubmissionHistory()).rejects.toThrow(
      'The history service returned an invalid submission record.',
    )
  })
})
