import { useMemo } from 'react'
import type { ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { UseFormSetError } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes'
import {
  courseRules,
  getSubjectsForCategory,
} from '../../data/courses'
import { usePortal } from '../../context/usePortal'
import { checkEligibility, getApiErrorMessage } from '../../services/studentsApi'
import {
  buildStudentSubmission,
  initialAssessmentValues,
} from './model'
import type { StudentAssessmentFormValues, SubmissionIssue } from './model'

function applySubmissionIssue(
  setError: UseFormSetError<StudentAssessmentFormValues>,
  issue: SubmissionIssue,
) {
  switch (issue.field) {
    case 'age':
    case 'gender':
    case 'category':
    case 'desiredCourse':
    case 'jeeQualified':
    case 'neetQualified':
      setError(issue.field, { message: issue.message })
      break
    case 'marks':
      setError('root.serverError', { message: issue.message })
      break
  }
}

export function useStudentAssessmentForm() {
  const navigate = useNavigate()
  const { saveResult } = usePortal()
  const form = useForm<StudentAssessmentFormValues>({
    defaultValues: initialAssessmentValues,
    mode: 'onSubmit',
  })
  const selectedCategory = useWatch({ control: form.control, name: 'category' })
  const selectedCourse = useWatch({ control: form.control, name: 'desiredCourse' })
  const jeeQualified = useWatch({ control: form.control, name: 'jeeQualified' })
  const neetQualified = useWatch({ control: form.control, name: 'neetQualified' })
  const examRule = courseRules[selectedCourse]?.exam
  const requiredSubjects = getSubjectsForCategory(selectedCategory)
  const availableCourses = useMemo(
    () => Object.entries(courseRules).filter(([, rule]) => rule.category === selectedCategory),
    [selectedCategory],
  )

  const categoryRegistration = form.register('category', {
    required: 'Select a course category.',
  })

  const onCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    void categoryRegistration.onChange(event)
    form.setValue('desiredCourse', '', { shouldValidate: false })
    form.setValue('marks', {}, { shouldValidate: false })
    form.setValue('jeeQualified', '')
    form.setValue('neetQualified', '')
    form.clearErrors(['desiredCourse', 'marks', 'jeeQualified', 'neetQualified'])
    form.clearErrors('category')
  }

  const submit = async (values: StudentAssessmentFormValues) => {
    const submissionResult = buildStudentSubmission(values)
    if (!submissionResult.success) {
      applySubmissionIssue(form.setError, submissionResult.issue)
      return
    }

    try {
      const result = await checkEligibility(submissionResult.submission)
      saveResult(result)
      navigate(ROUTES.result)
    } catch (error) {
      form.setError('root.serverError', { message: getApiErrorMessage(error) })
    }
  }

  return {
    availableCourses,
    categoryRegistration,
    clearForm: () => form.reset(initialAssessmentValues),
    examRule,
    form,
    jeeQualified,
    neetQualified,
    onCategoryChange,
    onSubmit: form.handleSubmit(submit),
    requiredSubjects,
    selectedCategory,
  }
}
