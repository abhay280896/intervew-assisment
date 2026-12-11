import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import type { StudentAssessmentFormValues } from '../model'
import AssessmentSection from './AssessmentSection'

type ExamFieldName = 'jeeQualified' | 'neetQualified'

export default function EntranceExaminationSection({
  errors,
  examRule,
  jeeQualified,
  neetQualified,
  register,
}: {
  errors: FieldErrors<StudentAssessmentFormValues>
  examRule: 'JEE' | 'NEET' | null | undefined
  jeeQualified: StudentAssessmentFormValues['jeeQualified']
  neetQualified: StudentAssessmentFormValues['neetQualified']
  register: UseFormRegister<StudentAssessmentFormValues>
}) {
  return (
    <>
      <AssessmentSection
        step="C"
        title="Entrance Examination Details"
        description="Answer the exam question required for your selected course."
      />
      <div className="qualification-row">
        <QualificationField
          label="JEE Qualified"
          name="jeeQualified"
          value={jeeQualified}
          error={errors.jeeQualified?.message}
          required={examRule === 'JEE'}
          register={register}
        />
        <QualificationField
          label="NEET Qualified"
          name="neetQualified"
          value={neetQualified}
          error={errors.neetQualified?.message}
          required={examRule === 'NEET'}
          register={register}
        />
      </div>
    </>
  )
}

function QualificationField({
  label,
  name,
  value,
  error,
  required,
  register,
}: {
  label: string
  name: ExamFieldName
  value: StudentAssessmentFormValues[ExamFieldName]
  error?: string
  required: boolean
  register: UseFormRegister<StudentAssessmentFormValues>
}) {
  return (
    <fieldset className={`qualification-field ${error ? 'has-error' : ''}`}>
      <legend>
        {label}
        {required && <b>*</b>}
      </legend>
      <div className="qualification-options">
        <label>
          <input
            type="radio"
            value="yes"
            {...register(name, {
              required: required ? `Select Yes or No for ${label}.` : false,
            })}
            checked={value === 'yes'}
          />{' '}
          Yes
        </label>
        <label>
          <input
            type="radio"
            value="no"
            {...register(name, {
              required: required ? `Select Yes or No for ${label}.` : false,
            })}
            checked={value === 'no'}
          />{' '}
          No
        </label>
      </div>
      {error && <small className="error">{error}</small>}
    </fieldset>
  )
}
