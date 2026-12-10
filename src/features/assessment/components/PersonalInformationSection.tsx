import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Field } from '../../../components/Field'
import {
  validateStudentAge,
  validateStudentName,
} from '../../../utils/validation'
import type { StudentAssessmentFormValues } from '../model'
import { AssessmentSection } from './AssessmentSection'

export function PersonalInformationSection({
  errors,
  register,
}: {
  errors: FieldErrors<StudentAssessmentFormValues>
  register: UseFormRegister<StudentAssessmentFormValues>
}) {
  return (
    <>
      <AssessmentSection
        step="A"
        title="Personal Information"
        description="Enter the student's basic details"
      />
      <div className="row g-3 personal-grid">
        <div className="col-md-6">
          <Field label="Student Name" error={errors.studentName?.message} required>
            <input
              {...register('studentName', { validate: validateStudentName })}
              placeholder="Enter full name"
              autoComplete="name"
            />
          </Field>
        </div>
        <div className="col-md-3">
          <Field label="Age" error={errors.age?.message} required>
            <input
              type="number"
              min="17"
              max="25"
              {...register('age', {
                valueAsNumber: true,
                validate: validateStudentAge,
              })}
              placeholder="e.g. 18"
            />
          </Field>
        </div>
        <div className="col-md-3">
          <Field label="Gender" error={errors.gender?.message} required>
            <select {...register('gender', { required: 'Select a gender.' })}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </Field>
        </div>
      </div>
    </>
  )
}
