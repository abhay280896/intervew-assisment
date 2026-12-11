import type { ReactNode } from 'react'

export default function AssessmentSection({
  step,
  title,
  description,
  children,
}: {
  step: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <>
      <div className={`section-heading ${step === 'A' ? '' : 'second'}`}>
        <div className="step">{step}</div>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </>
  )
}
