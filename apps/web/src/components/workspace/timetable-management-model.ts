export type WeekDay = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
export type TimetableStatus = "draft" | "published";

export interface TimetablePeriod {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  kind: "lesson" | "break";
}

export interface TimetableSettings {
  schoolId: string;
  openingTime: string;
  closingTime: string;
  operatingDays: WeekDay[];
  periodDuration: number;
  periodsPerDay: number;
  breakAfterPeriod: number;
  breakDuration: number;
  levelSchedules: {
    KG: "standard" | "extended";
    Primary: "standard" | "extended";
    JHS: "standard" | "extended";
  };
}

export interface TimetableLesson {
  id: string;
  schoolId: string;
  academicYearId: string;
  termId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  classroom: string;
  day: WeekDay;
  periodId: string;
  startTime: string;
  endTime: string;
  status: TimetableStatus;
}

export interface TimetableConflict {
  type: "teacher" | "class" | "classroom" | "time";
  message: string;
  lessonId?: string;
}

export const initialTimetableSettings: TimetableSettings[] = [
  {
    schoolId: "akwapim-ridge",
    openingTime: "07:30",
    closingTime: "14:30",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    periodDuration: 40,
    periodsPerDay: 8,
    breakAfterPeriod: 4,
    breakDuration: 30,
    levelSchedules: { KG: "standard", Primary: "standard", JHS: "extended" },
  },
  {
    schoolId: "cape-coast-horizon",
    openingTime: "07:45",
    closingTime: "15:00",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    periodDuration: 40,
    periodsPerDay: 8,
    breakAfterPeriod: 4,
    breakDuration: 30,
    levelSchedules: { KG: "standard", Primary: "standard", JHS: "standard" },
  },
];

export const initialTimetablePeriods: Record<string, TimetablePeriod[]> = {
  "akwapim-ridge": [
    { id: "p1", name: "Period 1", startTime: "07:30", endTime: "08:10", kind: "lesson" },
    { id: "p2", name: "Period 2", startTime: "08:10", endTime: "08:50", kind: "lesson" },
    { id: "p3", name: "Period 3", startTime: "08:50", endTime: "09:30", kind: "lesson" },
    { id: "p4", name: "Period 4", startTime: "09:30", endTime: "10:10", kind: "lesson" },
    { id: "break", name: "Break", startTime: "10:10", endTime: "10:40", kind: "break" },
    { id: "p5", name: "Period 5", startTime: "10:40", endTime: "11:20", kind: "lesson" },
    { id: "p6", name: "Period 6", startTime: "11:20", endTime: "12:00", kind: "lesson" },
    { id: "p7", name: "Period 7", startTime: "12:00", endTime: "12:40", kind: "lesson" },
    { id: "p8", name: "Period 8", startTime: "12:40", endTime: "13:20", kind: "lesson" },
  ],
};
