import axios from 'axios'
import { API_ENDPOINTS } from '../app/apiEndpoints'
import { STORAGE_KEYS } from '../app/storageKeys'
import { evaluateLocally } from '../data/courses'
import { apiClient } from './apiClient'
import type { EligibilityResult, HistoryRecord, StudentSubmission } from '../types/student'

type BackendEligibility = {
  status: 'eligible' | 'not_eligible' | 'error'
  student_name?: string
  desired_course?: string
  percentage?: number | null
  message: string
  recommendations?: string[] | null
}

type BackendHistoryRow = {
  id: number
  student_name: string
  desired_course: string
  eligibility_status: 'eligible' | 'not_eligible'
  percentage?: number | null
  created_at: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isHistoryRecord(value: unknown): value is HistoryRecord {
  if (!isRecord(value)) return false
  return (typeof value.id === 'number' || typeof value.id === 'string')
    && typeof value.studentName === 'string'
    && typeof value.course === 'string'
    && typeof value.eligible === 'boolean'
    && (value.percentage === undefined || typeof value.percentage === 'number')
    && typeof value.submittedAt === 'string'
}

function readLocalHistory(): HistoryRecord[] {
  const saved = localStorage.getItem(STORAGE_KEYS.submissionHistory)
  if (!saved) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(saved)
  } catch (error) {
    console.error('Unable to parse locally saved submission history.', error)
    throw new Error('Saved submission history is unreadable. Clear browser storage to continue.', { cause: error })
  }

  if (!Array.isArray(parsed) || !parsed.every(isHistoryRecord)) {
    throw new Error('Saved submission history has an invalid format. Clear browser storage to continue.')
  }
  return parsed
}

function storeLocalResult(result: EligibilityResult) {
  const current = readLocalHistory()
  const row: HistoryRecord = {
    id: result.id ?? Date.now(),
    studentName: result.studentName,
    course: result.course,
    eligible: result.eligible,
    percentage: result.percentage,
    submittedAt: result.submittedAt,
  }
  localStorage.setItem(STORAGE_KEYS.submissionHistory, JSON.stringify([row, ...current]))
}

function isNetworkUnavailable(error: unknown) {
  return axios.isAxiosError(error)
    && (!error.response || error.response.status === 502 || error.code === 'ECONNABORTED')
}

function shouldUseDemoData() {
  const mode = import.meta.env.VITE_DATA_MODE
  if (mode === 'mock') return true
  if (mode === 'api') return false
  return import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL?.trim()
}

function mapEligibilityResponse(value: unknown, submission: StudentSubmission): EligibilityResult {
  if (!isRecord(value)) throw new Error('The eligibility service returned an unexpected response.')
  const data = value as Partial<BackendEligibility>
  if (data.status === 'error') {
    throw new Error(typeof data.message === 'string' ? data.message : 'The eligibility service could not process the request.')
  }
  if (data.status !== 'eligible' && data.status !== 'not_eligible') {
    throw new Error('The eligibility service returned an unsupported status.')
  }
  if (typeof data.message !== 'string') {
    throw new Error('The eligibility service returned an invalid result message.')
  }
  if (data.student_name !== undefined && typeof data.student_name !== 'string') {
    throw new Error('The eligibility service returned an invalid student name.')
  }
  if (data.desired_course !== undefined && typeof data.desired_course !== 'string') {
    throw new Error('The eligibility service returned an invalid course.')
  }
  if (data.percentage !== undefined && data.percentage !== null && typeof data.percentage !== 'number') {
    throw new Error('The eligibility service returned an invalid percentage.')
  }
  if (data.recommendations !== undefined && data.recommendations !== null
    && (!Array.isArray(data.recommendations) || !data.recommendations.every((item) => typeof item === 'string'))) {
    throw new Error('The eligibility service returned invalid recommendations.')
  }

  return {
    eligible: data.status === 'eligible',
    studentName: data.student_name || submission.studentName,
    course: data.desired_course || submission.desired_course,
    percentage: data.percentage ?? undefined,
    reason: data.message,
    recommendations: (data.recommendations || []).slice(0, 3),
    submittedAt: new Date().toISOString(),
    source: 'api',
  }
}

function evaluateAndStoreLocally(submission: StudentSubmission): EligibilityResult {
  const localResult = evaluateLocally(submission)
  const result: EligibilityResult = {
    ...localResult,
    studentName: submission.studentName,
    course: submission.desired_course,
    submittedAt: new Date().toISOString(),
    source: 'demo',
  }
  storeLocalResult(result)
  return result
}

export async function checkEligibility(submission: StudentSubmission): Promise<EligibilityResult> {
  if (shouldUseDemoData()) return evaluateAndStoreLocally(submission)

  try {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.checkEligibility, {
      name: submission.studentName,
      age: submission.age,
      gender: submission.gender,
      marks: submission.marks,
      qualification_exam: Object.fromEntries(
        Object.entries(submission.qualification_exam).filter(([, qualified]) => qualified),
      ),
      desired_course: submission.desired_course,
    })
    const result = mapEligibilityResponse(response.data, submission)
    storeLocalResult(result)
    return result
  } catch (error) {
    if (!isNetworkUnavailable(error)) throw error
    return evaluateAndStoreLocally(submission)
  }
}

function mapHistoryRow(value: unknown): HistoryRecord {
  if (!isRecord(value)) throw new Error('The history service returned an invalid submission record.')
  const row = value as Partial<BackendHistoryRow>
  if (typeof row.id !== 'number'
    || typeof row.student_name !== 'string'
    || typeof row.desired_course !== 'string'
    || (row.eligibility_status !== 'eligible' && row.eligibility_status !== 'not_eligible')
    || (row.percentage !== undefined && row.percentage !== null && typeof row.percentage !== 'number')
    || typeof row.created_at !== 'string') {
    throw new Error('The history service returned an invalid submission record.')
  }

  return {
    id: row.id,
    studentName: row.student_name,
    course: row.desired_course,
    eligible: row.eligibility_status === 'eligible',
    percentage: row.percentage ?? undefined,
    submittedAt: row.created_at,
  }
}

export async function getSubmissionHistory(): Promise<{ records: HistoryRecord[]; source: 'api' | 'demo' }> {
  if (shouldUseDemoData()) return { records: readLocalHistory(), source: 'demo' }

  try {
    const response = await apiClient.get<unknown>(API_ENDPOINTS.submissionHistory)
    const data = response.data
    if (!isRecord(data) || data.status !== 'success' || !Array.isArray(data.data)) {
      throw new Error('The history service returned an unexpected response.')
    }
    return { records: data.data.map(mapHistoryRow), source: 'api' }
  } catch (error) {
    if (!isNetworkUnavailable(error)) throw error
    return { records: readLocalHistory(), source: 'demo' }
  }
}

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || 'The server could not process the request.'
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
