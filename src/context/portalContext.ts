import { createContext } from 'react'
import type { EligibilityResult } from '../types/student'

export type PortalContextValue = {
  result: EligibilityResult | null
  saveResult: (result: EligibilityResult) => void
  clearResult: () => void
}

export const PortalContext = createContext<PortalContextValue | null>(null)
