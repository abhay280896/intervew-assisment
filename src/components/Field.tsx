import type { ReactNode } from 'react'

export default function Field({ label, error, required, children }: {
  label: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-label">{label}{required && <b>*</b>}</span>
      {children}
      {error && <small className="error">{error}</small>}
    </label>
  )
}
