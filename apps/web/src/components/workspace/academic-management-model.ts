export type AcademicYearStatus = "upcoming" | "active" | "completed";
export type TermStatus = "upcoming" | "active" | "completed";
export type EducationalLevel = "KG" | "Primary" | "JHS";
export type SubjectStatus = "active" | "archived";
export type CalendarCategory =
  | "School"
  | "Academic"
  | "Examination"
  | "Holiday"
  | "Vacation"
  | "Reopening";

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string;
  openingDate: string;
  closingDate: string;
  status: AcademicYearStatus;
  isActive: boolean;
}

export interface AcademicTerm {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: "First Term" | "Second Term" | "Third Term";
  openingDate: string;
  closingDate: string;
  vacationDate: string;
  reopeningDate: string;
  status: TermStatus;
}

export interface AcademicClass {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string;
  grade: string;
  level: EducationalLevel;
  stream: string;
  capacity: number;
  classTeacherId: string;
  status: "active" | "archived";
}

export interface AcademicSubject {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  learningArea: string;
  levels: EducationalLevel[];
  type: "Compulsory" | "Optional";
  status: SubjectStatus;
  classIds: string[];
}

export interface CurriculumConfiguration {
  id: string;
  schoolId: string;
  academicYearId: string;
  level: EducationalLevel;
  category: string;
  subjectId: string;
  status: "draft" | "approved";
  updatedAt: string;
}

export interface AcademicAssignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  termId: string;
  teacherId: string;
  classId: string;
  subjectIds: string[];
  isClassTeacher: boolean;
}

export interface CalendarEvent {
  id: string;
  schoolId: string;
  academicYearId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  category: CalendarCategory;
}

export interface AcademicYearInput {
  id?: string;
  name: string;
  openingDate: string;
  closingDate: string;
  status: AcademicYearStatus;
}

export interface AcademicTermInput {
  id?: string;
  academicYearId: string;
  name: AcademicTerm["name"];
  openingDate: string;
  closingDate: string;
  vacationDate: string;
  reopeningDate: string;
  status: TermStatus;
}

export interface AcademicClassInput {
  id?: string;
  academicYearId: string;
  name: string;
  grade: string;
  level: EducationalLevel;
  stream: string;
  capacity: number;
  classTeacherId: string;
  status: "active" | "archived";
}

export interface AcademicSubjectInput {
  id?: string;
  name: string;
  code: string;
  learningArea: string;
  levels: EducationalLevel[];
  type: AcademicSubject["type"];
  status: SubjectStatus;
  classIds: string[];
}

export interface CurriculumInput {
  id?: string;
  academicYearId: string;
  level: EducationalLevel;
  category: string;
  subjectId: string;
  status: CurriculumConfiguration["status"];
}

export interface AcademicAssignmentInput {
  id?: string;
  academicYearId: string;
  termId: string;
  teacherId: string;
  classId: string;
  subjectIds: string[];
  isClassTeacher: boolean;
}

export interface CalendarEventInput {
  id?: string;
  academicYearId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  category: CalendarCategory;
}

export const GHANA_GRADES: { level: EducationalLevel; grades: string[] }[] = [
  { level: "KG", grades: ["KG 1", "KG 2"] },
  {
    level: "Primary",
    grades: [
      "Primary 1",
      "Primary 2",
      "Primary 3",
      "Primary 4",
      "Primary 5",
      "Primary 6",
    ],
  },
  { level: "JHS", grades: ["JHS 1", "JHS 2", "JHS 3"] },
];

export const initialAcademicYears: AcademicYear[] = [
  {
    id: "ay-2025-26",
    schoolId: "akwapim-ridge",
    name: "2025/26",
    openingDate: "2025-09-08",
    closingDate: "2026-07-24",
    status: "completed",
    isActive: false,
  },
  {
    id: "ay-2026-27",
    schoolId: "akwapim-ridge",
    name: "2026/27",
    openingDate: "2026-09-07",
    closingDate: "2027-07-30",
    status: "active",
    isActive: true,
  },
  {
    id: "ay-2027-28",
    schoolId: "akwapim-ridge",
    name: "2027/28",
    openingDate: "2027-09-06",
    closingDate: "2028-07-28",
    status: "upcoming",
    isActive: false,
  },
  {
    id: "ay-ch-2026-27",
    schoolId: "cape-coast-horizon",
    name: "2026/27",
    openingDate: "2026-09-07",
    closingDate: "2027-07-30",
    status: "active",
    isActive: true,
  },
];

export const initialAcademicTerms: AcademicTerm[] = [
  {
    id: "term-ar-t1",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "First Term",
    openingDate: "2026-09-07",
    closingDate: "2026-12-18",
    vacationDate: "2026-12-19",
    reopeningDate: "2027-01-11",
    status: "active",
  },
  {
    id: "term-ar-t2",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "Second Term",
    openingDate: "2027-01-11",
    closingDate: "2027-04-16",
    vacationDate: "2027-04-17",
    reopeningDate: "2027-05-10",
    status: "upcoming",
  },
  {
    id: "term-ar-t3",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "Third Term",
    openingDate: "2027-05-10",
    closingDate: "2027-07-30",
    vacationDate: "2027-07-31",
    reopeningDate: "2027-09-06",
    status: "upcoming",
  },
];

export const initialAcademicClasses: AcademicClass[] = [
  {
    id: "class-kg1-a",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "KG 1 A",
    grade: "KG 1",
    level: "KG",
    stream: "A",
    capacity: 30,
    classTeacherId: "ar-teacher-abena",
    status: "active",
  },
  {
    id: "class-primary1-a",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "Primary 1 A",
    grade: "Primary 1",
    level: "Primary",
    stream: "A",
    capacity: 40,
    classTeacherId: "ar-teacher-abena",
    status: "active",
  },
  {
    id: "class-primary5-a",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "Primary 5 A",
    grade: "Primary 5",
    level: "Primary",
    stream: "A",
    capacity: 40,
    classTeacherId: "ar-teacher-abena",
    status: "active",
  },
  {
    id: "class-primary5-b",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "Primary 5 B",
    grade: "Primary 5",
    level: "Primary",
    stream: "B",
    capacity: 38,
    classTeacherId: "ar-teacher-kofi",
    status: "active",
  },
  {
    id: "class-jhs1-a",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    name: "JHS 1 A",
    grade: "JHS 1",
    level: "JHS",
    stream: "A",
    capacity: 42,
    classTeacherId: "ar-teacher-kofi",
    status: "active",
  },
  {
    id: "class-primary1-a-ch",
    schoolId: "cape-coast-horizon",
    academicYearId: "ay-ch-2026-27",
    name: "Primary 1 A",
    grade: "Primary 1",
    level: "Primary",
    stream: "A",
    capacity: 35,
    classTeacherId: "",
    status: "active",
  },
];

export const initialAcademicSubjects: AcademicSubject[] = [
  {
    id: "subject-english",
    schoolId: "akwapim-ridge",
    name: "English Language",
    code: "ENG",
    learningArea: "Languages",
    levels: ["Primary", "JHS"],
    type: "Compulsory",
    status: "active",
    classIds: ["class-primary1-a", "class-primary5-a", "class-primary5-b", "class-jhs1-a"],
  },
  {
    id: "subject-mathematics",
    schoolId: "akwapim-ridge",
    name: "Mathematics",
    code: "MAT",
    learningArea: "Numeracy",
    levels: ["KG", "Primary", "JHS"],
    type: "Compulsory",
    status: "active",
    classIds: ["class-primary1-a", "class-primary5-a", "class-primary5-b", "class-jhs1-a"],
  },
  {
    id: "subject-science",
    schoolId: "akwapim-ridge",
    name: "Science",
    code: "SCI",
    learningArea: "Science",
    levels: ["Primary", "JHS"],
    type: "Compulsory",
    status: "active",
    classIds: ["class-primary5-a", "class-primary5-b", "class-jhs1-a"],
  },
  {
    id: "subject-social",
    schoolId: "akwapim-ridge",
    name: "Social Studies",
    code: "SOS",
    learningArea: "Social Sciences",
    levels: ["Primary", "JHS"],
    type: "Compulsory",
    status: "active",
    classIds: ["class-primary5-a", "class-primary5-b", "class-jhs1-a"],
  },
  {
    id: "subject-ict",
    schoolId: "akwapim-ridge",
    name: "Information and Communication Technology",
    code: "ICT",
    learningArea: "Technology",
    levels: ["Primary", "JHS"],
    type: "Optional",
    status: "active",
    classIds: ["class-primary5-a", "class-jhs1-a"],
  },
  {
    id: "subject-owop",
    schoolId: "akwapim-ridge",
    name: "Our World Our People",
    code: "OWOP",
    learningArea: "Citizenship",
    levels: ["Primary"],
    type: "Compulsory",
    status: "active",
    classIds: ["class-primary1-a", "class-primary5-a", "class-primary5-b"],
  },
];

export const initialCurriculumConfigurations: CurriculumConfiguration[] = [
  {
    id: "curr-primary-eng",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    level: "Primary",
    category: "Languages",
    subjectId: "subject-english",
    status: "approved",
    updatedAt: "2026-08-12",
  },
  {
    id: "curr-primary-mat",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    level: "Primary",
    category: "Numeracy",
    subjectId: "subject-mathematics",
    status: "approved",
    updatedAt: "2026-08-12",
  },
  {
    id: "curr-jhs-science",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    level: "JHS",
    category: "Science",
    subjectId: "subject-science",
    status: "draft",
    updatedAt: "2026-09-02",
  },
];

export const initialAcademicAssignments: AcademicAssignment[] = [
  {
    id: "assignment-abena-primary5",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    termId: "term-ar-t1",
    teacherId: "ar-teacher-abena",
    classId: "class-primary5-a",
    subjectIds: ["subject-english", "subject-mathematics"],
    isClassTeacher: true,
  },
  {
    id: "assignment-kofi-primary5",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    termId: "term-ar-t1",
    teacherId: "ar-teacher-kofi",
    classId: "class-primary5-b",
    subjectIds: ["subject-mathematics", "subject-science"],
    isClassTeacher: true,
  },
  {
    id: "assignment-kwame-jhs",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    termId: "term-ar-t1",
    teacherId: "ar-teacher-kofi",
    classId: "class-jhs1-a",
    subjectIds: ["subject-science", "subject-ict"],
    isClassTeacher: true,
  },
];

export const initialCalendarEvents: CalendarEvent[] = [
  {
    id: "event-opening",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    title: "First Term reopens",
    description: "All classes resume instruction.",
    startDate: "2026-09-07",
    endDate: "2026-09-07",
    category: "Reopening",
  },
  {
    id: "event-holiday",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    title: "Founder's Day",
    description: "Public holiday.",
    startDate: "2026-09-21",
    endDate: "2026-09-21",
    category: "Holiday",
  },
  {
    id: "event-exams",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    title: "First Term examinations",
    description: "Class and subject assessments.",
    startDate: "2026-12-07",
    endDate: "2026-12-11",
    category: "Examination",
  },
  {
    id: "event-vacation",
    schoolId: "akwapim-ridge",
    academicYearId: "ay-2026-27",
    title: "Christmas vacation",
    description: "End of First Term activities.",
    startDate: "2026-12-19",
    endDate: "2027-01-10",
    category: "Vacation",
  },
];
