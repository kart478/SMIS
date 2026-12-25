export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export interface AttendanceSession {
  id: string;
  schoolId: string;
  personType: "student" | "staff";
  academicYearId: string;
  termId: string;
  classId?: string;
  date: string;
  status: "draft" | "completed";
  completedAt?: string;
  completedBy: string;
}

export interface PersonAttendanceRecord {
  id: string;
  schoolId: string;
  sessionId: string;
  personId: string;
  personType: "student" | "staff";
  status: AttendanceStatus;
  remark: string;
  arrivalTime?: string;
  departureTime?: string;
  absenceExplanation?: string;
  explanationStatus?: "pending" | "approved" | "rejected";
  explanationVerified: boolean;
  audit: AttendanceAuditEntry[];
}

export interface AttendanceAuditEntry {
  id: string;
  changedAt: string;
  changedBy: string;
  previousStatus: AttendanceStatus;
  nextStatus: AttendanceStatus;
  reason: string;
}

export interface AttendanceSettings {
  schoolId: string;
  attendanceDays: string[];
  openingTime: string;
  expectedArrivalTime: string;
  lateThresholdMinutes: number;
  teacherRecordingEnabled: boolean;
  correctionPermissions: "administrators-only" | "teachers-and-administrators";
  staffAttendanceEnabled: boolean;
  parentExplanationsEnabled: boolean;
}

export const initialAttendanceSettings: AttendanceSettings[] = [
  {
    schoolId: "akwapim-ridge",
    attendanceDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    openingTime: "07:30",
    expectedArrivalTime: "07:45",
    lateThresholdMinutes: 15,
    teacherRecordingEnabled: true,
    correctionPermissions: "teachers-and-administrators",
    staffAttendanceEnabled: true,
    parentExplanationsEnabled: true,
  },
  {
    schoolId: "cape-coast-horizon",
    attendanceDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    openingTime: "07:30",
    expectedArrivalTime: "07:45",
    lateThresholdMinutes: 10,
    teacherRecordingEnabled: true,
    correctionPermissions: "administrators-only",
    staffAttendanceEnabled: true,
    parentExplanationsEnabled: true,
  },
];
