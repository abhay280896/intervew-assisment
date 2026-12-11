import type { ChangeEvent } from 'react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormRegisterReturn,
} from 'react-hook-form'
import Field from '../../../components/Field'
import { categoryOrder, subjectLabel } from '../../../data/courses'
import type { CourseCategory } from '../../../data/courses'
import type { Subject } from '../../../types/student'
import { validateSubjectMark } from '../../../utils/validation'
import type { StudentAssessmentFormValues } from '../model'
import AssessmentSection from './AssessmentSection'

export default function AcademicInformationSection({
  category,
  errors,
  onCategoryChange,
  categoryRegistration,
  register,
  subjects,
}: {
  category: CourseCategory | ''
  errors: FieldErrors<StudentAssessmentFormValues>
  onCategoryChange: (event: ChangeEvent<HTMLSelectElement>) => void
  categoryRegistration: UseFormRegisterReturn<'category'>
  register: UseFormRegister<StudentAssessmentFormValues>
  subjects: Subject[]
}) {
  return (
    <>
      <AssessmentSection
        step="B"
        title="Academic Information"
        description="Select a category to load its six named subjects and filter courses in Section D."
      />
      <Field label="Course Category" error={errors.category?.message} required>
        <select
          {...categoryRegistration}
          onChange={onCategoryChange}
        >
          <option value="">Select a category</option>
          {categoryOrder.map((item) => (
            <option value={item} key={item}>{item}</option>
          ))}
        </select>
      </Field>
      {category ? (
        <div className="marks-grid category-marks">
          {subjects.map((subject) => (
            <Field
              label={subjectLabel[subject]}
              error={errors.marks?.[subject]?.message}
              required
              key={subject}
            >
              <div className="mark-input">
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  {...register(`marks.${subject}` as `marks.${Subject}`, {
                    valueAsNumber: true,
                    validate: validateSubjectMark,
                  })}
                />
                <span>%</span>
              </div>
            </Field>
          ))}
        </div>
      ) : (
        <div className="select-course-note">
          Choose a course category above to load the six subject marks.
        </div>
      )}
    </>
  )
}
