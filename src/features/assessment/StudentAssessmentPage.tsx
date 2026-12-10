import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes'
import { Button } from '../../components/Button'
import { AcademicInformationSection } from './components/AcademicInformationSection'
import { CourseSelectionSection } from './components/CourseSelectionSection'
import { EntranceExaminationSection } from './components/EntranceExaminationSection'
import { PersonalInformationSection } from './components/PersonalInformationSection'
import { useStudentAssessmentForm } from './useStudentAssessmentForm'

export function StudentAssessmentPage() {
  const navigate = useNavigate()
  const assessment = useStudentAssessmentForm()
  const { errors, isSubmitting } = assessment.form.formState

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">STUDENT REGISTRATION</p>
          <h1>Student Registration</h1>
        </div>
        <button
          type="button"
          className="history-link"
          onClick={() => navigate(ROUTES.history)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            height="24px"
            width="24px"
            fill="#405aab"
            aria-hidden="true"
          >
            <path d="M11.96,20q-3.05,0-5.31-1.99T4.03,13H5.04q0.41,2.58 2.35,4.29T11.96,19q2.93,0 4.96-2.04q2.04-2.04 2.04-4.96q0-2.93-2.04-4.96T11.96,5Q10.41,5 9.04,5.66T6.63,7.46H9.12v1H4.96V4.31h1V6.7Q7.12,5.42 8.68,4.71T11.96,4q1.66,0 3.12,0.63t2.54,1.71t1.71,2.54T19.96,12t-0.63,3.12t-1.71,2.54t-2.54,1.71T11.96,20Zm3.2-4.15l-3.65-3.65V7h1v4.79l3.35,3.35l-0.71,0.71Z" />
          </svg>{' '}
          <span>View History</span>
        </button>
      </header>

      <form onSubmit={assessment.onSubmit} noValidate>
        <section className="form-card">
          <PersonalInformationSection
            errors={errors}
            register={assessment.form.register}
          />
          <AcademicInformationSection
            category={assessment.selectedCategory}
            categoryRegistration={assessment.categoryRegistration}
            errors={errors}
            onCategoryChange={assessment.onCategoryChange}
            register={assessment.form.register}
            subjects={assessment.requiredSubjects}
          />
          <EntranceExaminationSection
            errors={errors}
            examRule={assessment.examRule}
            jeeQualified={assessment.jeeQualified}
            neetQualified={assessment.neetQualified}
            register={assessment.form.register}
          />
          <CourseSelectionSection
            categorySelected={Boolean(assessment.selectedCategory)}
            courses={assessment.availableCourses}
            errors={errors}
            register={assessment.form.register}
          />

          {errors.root?.serverError?.message && (
            <div className="api-error" role="alert">
              {errors.root.serverError.message}
            </div>
          )}
          <div className="form-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={assessment.clearForm}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Checking eligibility...' : 'Check Eligibility'}
              <span aria-hidden="true"></span>
            </Button>
          </div>
        </section>
      </form>
    </>
  )
}
