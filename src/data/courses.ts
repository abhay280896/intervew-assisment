import type { StudentSubmission, Subject } from "../types/student";

export type CourseCategory =
  | "Engineering"
  | "Medicine"
  | "Commerce"
  | "Humanities";

export type CourseRule = {
  category: CourseCategory;
  subjects: Subject[];
  exam: "JEE" | "NEET" | null;
  cutoff: number;
};

export const courseRules: Record<string, CourseRule> = {
  "Computer Science Engineering": {
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Math"],
    exam: "JEE",
    cutoff: 75,
  },
  "Mechanical Engineering": {
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Math"],
    exam: "JEE",
    cutoff: 70,
  },
  "Electrical Engineering": {
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Math"],
    exam: "JEE",
    cutoff: 70,
  },
  "Civil Engineering": {
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Math"],
    exam: "JEE",
    cutoff: 65,
  },
  "Electronics and Communication Engineering": {
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Math"],
    exam: "JEE",
    cutoff: 70,
  },
  MBBS: {
    category: "Medicine",
    subjects: ["Physics", "Chemistry", "Biology"],
    exam: "NEET",
    cutoff: 85,
  },
  "BDS (Dentistry)": {
    category: "Medicine",
    subjects: ["Physics", "Chemistry", "Biology"],
    exam: "NEET",
    cutoff: 80,
  },
  "BAMS (Ayurveda)": {
    category: "Medicine",
    subjects: ["Physics", "Chemistry", "Biology"],
    exam: "NEET",
    cutoff: 75,
  },
  "BHMS (Homeopathy)": {
    category: "Medicine",
    subjects: ["Physics", "Chemistry", "Biology"],
    exam: "NEET",
    cutoff: 75,
  },
  "BPT (Physiotherapy)": {
    category: "Medicine",
    subjects: ["Physics", "Chemistry", "Biology"],
    exam: "NEET",
    cutoff: 70,
  },
  "B.Com (Bachelor of Commerce)": {
    category: "Commerce",
    subjects: ["Accountancy", "Business Studies", "Economics"],
    exam: null,
    cutoff: 0,
  },
  "BBA (Bachelor of Business Administration)": {
    category: "Commerce",
    subjects: ["Accountancy", "Business Studies", "Economics"],
    exam: null,
    cutoff: 0,
  },
  "BBM (Bachelor of Business Management)": {
    category: "Commerce",
    subjects: ["Accountancy", "Business Studies", "Economics"],
    exam: null,
    cutoff: 0,
  },
  "CA (Chartered Accountancy)": {
    category: "Commerce",
    subjects: ["Accountancy", "Business Studies", "Economics"],
    exam: null,
    cutoff: 0,
  },
  "BA in History": {
    category: "Humanities",
    subjects: ["History", "Political Science", "Geography"],
    exam: null,
    cutoff: 0,
  },
  "BA in Psychology": {
    category: "Humanities",
    subjects: ["Psychology", "Sociology", "English"],
    exam: null,
    cutoff: 0,
  },
  "BA in Sociology": {
    category: "Humanities",
    subjects: ["Sociology", "Political Science", "History"],
    exam: null,
    cutoff: 0,
  },
  "BA in Political Science": {
    category: "Humanities",
    subjects: ["Political Science", "History", "Geography"],
    exam: null,
    cutoff: 0,
  },
  "BA in English": {
    category: "Humanities",
    subjects: ["English", "History", "Political Science"],
    exam: null,
    cutoff: 0,
  },
};

export const categoryOrder: CourseCategory[] = [
  "Engineering",
  "Medicine",
  "Commerce",
  "Humanities",
];

export const categorySubjects: Record<CourseCategory, Subject[]> = {
  Engineering: [
    "Physics",
    "Chemistry",
    "Math",
    "English",
    "Computer Science",
    "Information Technology",
  ],
  Medicine: [
    "Physics",
    "Chemistry",
    "Biology",
    "English",
    "Math",
    "Psychology",
  ],
  Commerce: [
    "Accountancy",
    "Business Studies",
    "Economics",
    "English",
    "Math",
    "Business Mathematics",
  ],
  Humanities: [
    "History",
    "Political Science",
    "Geography",
    "Psychology",
    "Sociology",
    "English",
  ],
};

export const subjectLabel: Record<Subject, string> = {
  Physics: "Physics",
  Chemistry: "Chemistry",
  Math: "Mathematics",
  Biology: "Biology",
  English: "English",
  "Computer Science": "Computer Science",
  "Information Technology": "Information Technology",
  Accountancy: "Accountancy",
  "Business Studies": "Business Studies",
  "Business Mathematics": "Business Mathematics",
  Economics: "Economics",
  History: "History",
  "Political Science": "Political Science",
  Geography: "Geography",
  Psychology: "Psychology",
  Sociology: "Sociology",
};

export function getSubjectsForCategory(
  category: CourseCategory | "",
): Subject[] {
  return category ? categorySubjects[category] : [];
}

export function getSubjectsForCourse(course: string): Subject[] {
  const rule = courseRules[course];
  if (!rule) return [];
  return getSubjectsForCategory(rule.category);
}

export function evaluateLocally(submission: StudentSubmission) {
  const rule = courseRules[submission.desired_course];
  if (!rule) throw new Error("Please select a valid course.");
  for (const [subject, mark] of Object.entries(submission.marks)) {
    if (mark < 35 || mark > 100) {
      throw new Error(`Marks for ${subject} must be between 35 and 100.`);
    }
  }
  const missingSubject = rule.subjects.find(
    (subject) => !(subject in submission.marks),
  );
  if (missingSubject) {
    return {
      eligible: false,
      percentage: undefined,
      reason: `${missingSubject} marks are required.`,
      recommendations: [],
    };
  }
  if (rule.exam && !submission.qualification_exam[rule.exam]) {
    return {
      eligible: false,
      percentage: undefined,
      reason: `${rule.exam} qualification is required for ${rule.category} courses.`,
      recommendations: [],
    };
  }
  const percentage =
    rule.subjects.reduce((sum, subject) => sum + submission.marks[subject], 0) /
    rule.subjects.length;
  const eligible = percentage >= rule.cutoff;
  const recommendations = eligible
    ? []
    : Object.entries(courseRules)
        .filter(
          ([course, alternative]) =>
            course !== submission.desired_course &&
            alternative.subjects.every(
              (subject) => subject in submission.marks,
            ) &&
            (!alternative.exam ||
              submission.qualification_exam[alternative.exam]) &&
            alternative.subjects.reduce(
              (sum, subject) => sum + submission.marks[subject],
              0,
            ) /
              alternative.subjects.length >=
              alternative.cutoff,
        )
        .slice(0, 3)
        .map(([course]) => course);

  return {
    eligible,
    percentage,
    reason: eligible
      ? "Student is eligible for the desired course"
      : `Percentage is below the required cutoff of ${rule.cutoff}%.`,
    recommendations,
  };
}
