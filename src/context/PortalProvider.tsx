import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { STORAGE_KEYS } from '../app/storageKeys'
import { PortalContext } from './portalContext'
import type { EligibilityResult } from '../types/student'

function isEligibilityResult(value: unknown): value is EligibilityResult {
  if (typeof value !== 'object' || value === null) return false
  const result = value as Record<string, unknown>
  return typeof result.eligible === 'boolean'
    && typeof result.studentName === 'string'
    && typeof result.course === 'string'
    && typeof result.reason === 'string'
    && Array.isArray(result.recommendations)
    && result.recommendations.every((item) => typeof item === 'string')
    && typeof result.submittedAt === 'string'
}

function getStoredResult(): EligibilityResult | null {
  const saved = sessionStorage.getItem(STORAGE_KEYS.eligibilityResult)
  if (!saved) return null
  try {
    const parsed: unknown = JSON.parse(saved)
    if (!isEligibilityResult(parsed)) throw new Error('Saved result has an invalid shape.')
    return parsed
  } catch (error) {
    console.error('Unable to read the saved eligibility result.', error)
    sessionStorage.removeItem(STORAGE_KEYS.eligibilityResult)
    return null
  }
}

export default function PortalProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<EligibilityResult | null>(getStoredResult)
  const value = useMemo(() => ({
    result,
    saveResult: (nextResult: EligibilityResult) => {
      sessionStorage.setItem(STORAGE_KEYS.eligibilityResult, JSON.stringify(nextResult))
      setResult(nextResult)
    },
    clearResult: () => {
      sessionStorage.removeItem(STORAGE_KEYS.eligibilityResult)
      setResult(null)
    },
  }), [result])

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}
