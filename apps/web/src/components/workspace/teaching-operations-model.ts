export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  classId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  note: string;
  markedBy: string;
}

export interface TimetableEntry {
  id: string;
  schoolId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  period: number;
  startTime: string;
  endTime: string;
  room: string;
}

export interface HomeworkAssignment {
  id: string;
  schoolId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  title: string;
  instructions: string;
  assignedDate: string;
  dueDate: string;
  status: "draft" | "published" | "closed";
}

export interface Assessment {
  id: string;
  schoolId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  title: string;
  type: "Class exercise" | "Assignment" | "Test" | "Examination";
  date: string;
  totalMarks: number;
  status: "draft" | "scheduled" | "completed";
}

export interface AssessmentScore {
  id: string;
  schoolId: string;
  assessmentId: string;
  studentId: string;
  marks: number;
  comment: string;
}

export interface GradingScheme {
  id: string;
  schoolId: string;
  name: string;
  grade: string;
  minimumPercent: number;
  remark: string;
}

export const initialAttendanceRecords: AttendanceRecord[] = [
  {
    id: "att-1",
    schoolId: "akwapim-ridge",
    classId: "class-p6-a",
    studentId: "stu-kwame",
    date: "2026-12-25",
    status: "present",
    note: "",
    markedBy: "Abena Frimpong",
  },
];

export const initialTimetableEntries: TimetableEntry[] = [
  {
    id: "tt-1",
    schoolId: "akwapim-ridge",
    classId: "class-p6-a",
    subjectId: "subject-mathematics",
    teacherId: "emp-1",
    day: "Monday",
    period: 1,
    startTime: "08:00",
    endTime: "08:40",
    room: "P6-A",
  },
  {
    id: "tt-2",
    schoolId: "akwapim-ridge",
    classId: "class-p6-a",
    subjectId: "subject-english",
    teacherId: "emp-2",
    day: "Monday",
    period: 2,
    startTime: "08:40",
    endTime: "09:20",
    room: "P6-A",
  },
];

export const initialHomeworkAssignments: HomeworkAssignment[] = [
  {
    id: "hw-1",
    schoolId: "akwapim-ridge",
    classId: "class-p6-a",
    subjectId: "subject-mathematics",
    teacherId: "emp-1",
    title: "Fractions practice",
    instructions: "Complete exercises 1 to 12 and show working.",
    assignedDate: "2026-12-22",
    dueDate: "2026-12-28",
    status: "published",
  },
];

export const initialAssessments: Assessment[] = [
  {
    id: "assessment-1",
    schoolId: "akwapim-ridge",
    classId: "class-p6-a",
    subjectId: "subject-mathematics",
    teacherId: "emp-1",
    title: "Fractions test",
    type: "Test",
    date: "2026-12-30",
    totalMarks: 50,
    status: "scheduled",
  },
];

export const initialAssessmentScores: AssessmentScore[] = [
  {
    id: "score-1",
    schoolId: "akwapim-ridge",
    assessmentId: "assessment-1",
    studentId: "stu-kwame",
    marks: 42,
    comment: "Excellent understanding",
  },
];

export const initialGradingSchemes: GradingScheme[] = [
  { id: "grade-1", schoolId: "akwapim-ridge", name: "Basic Education", grade: "A", minimumPercent: 80, remark: "Excellent" },
  { id: "grade-2", schoolId: "akwapim-ridge", name: "Basic Education", grade: "B", minimumPercent: 70, remark: "Very good" },
  { id: "grade-3", schoolId: "akwapim-ridge", name: "Basic Education", grade: "C", minimumPercent: 60, remark: "Good" },
  { id: "grade-4", schoolId: "akwapim-ridge", name: "Basic Education", grade: "D", minimumPercent: 50, remark: "Credit" },
  { id: "grade-5", schoolId: "akwapim-ridge", name: "Basic Education", grade: "F", minimumPercent: 0, remark: "Needs improvement" },
];
