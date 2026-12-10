export function validateStudentName(value: string) {
  if (!value.trim()) return 'Student name is required.'
  return /^[A-Za-z ]+$/.test(value.trim()) || 'Use alphabets and spaces only.'
}

export function validateStudentAge(value: number | undefined) {
  if (value === undefined || !Number.isFinite(value)) return 'Age is required.'
  if (!Number.isInteger(value) || value < 17 || value > 25) return 'Age must be a whole number between 17 and 25.'
  return true
}

export function validateSubjectMark(value: number | undefined) {
  if (value === undefined || !Number.isFinite(value)) return 'Subject marks are required.'
  if (value < 0 || value > 100) return 'Marks must be between 0 and 100.'
  return true
}
