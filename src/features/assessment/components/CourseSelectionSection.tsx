import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import Field from '../../../components/Field'
import type { CourseRule } from '../../../data/courses'
import type { StudentAssessmentFormValues } from '../model'
import AssessmentSection from './AssessmentSection'

export default function CourseSelectionSection({
  categorySelected,
  courses,
  errors,
  register,
}: {
  categorySelected: boolean
  courses: Array<[string, CourseRule]>
  errors: FieldErrors<StudentAssessmentFormValues>
  register: UseFormRegister<StudentAssessmentFormValues>
}) {
  return (
    <>
      <AssessmentSection
        step="D"
        title="Course Selection"
        description="Select a course from the category chosen in Section B."
      />
      <Field label="Desired Course" error={errors.desiredCourse?.message} required>
        <select
          disabled={!categorySelected}
          {...register('desiredCourse', { required: 'Select a desired course.' })}
        >
          <option value="">
            {categorySelected ? 'Select a course' : 'Select a category first'}
          </option>
          {courses.map(([name]) => (
            <option value={name} key={name}>{name}</option>
          ))}
        </select>
      </Field>
      {!categorySelected && (
        <div className="select-course-note">
          Select a course category in Section B to see available courses.
        </div>
      )}
    </>
  )
}
