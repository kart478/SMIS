"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import {
  initialAssessmentScores,
  initialAssessments,
  initialAttendanceRecords,
  initialGradingSchemes,
  initialHomeworkAssignments,
  initialTimetableEntries,
  type Assessment,
  type AssessmentScore,
  type AttendanceRecord,
  type HomeworkAssignment,
  type TimetableEntry,
} from "./teaching-operations-model";

interface TeachingOperationsValue {
  attendance: AttendanceRecord[];
  timetable: TimetableEntry[];
  homework: HomeworkAssignment[];
  assessments: Assessment[];
  scores: AssessmentScore[];
  setAttendanceStatus: (
    schoolId: string,
    classId: string,
    studentId: string,
    date: string,
    status: AttendanceRecord["status"],
  ) => void;
  saveHomework: (
    schoolId: string,
    input: Omit<HomeworkAssignment, "id" | "schoolId">,
  ) => HomeworkAssignment;
  saveAssessment: (
    schoolId: string,
    input: Omit<Assessment, "id" | "schoolId">,
  ) => Assessment;
  saveScore: (
    schoolId: string,
    assessmentId: string,
    studentId: string,
    marks: number,
  ) => void;
}

const TeachingOperationsContext = createContext<TeachingOperationsValue | undefined>(undefined);

export function TeachingOperationsProvider({ children }: { children: ReactNode }) {
  const [attendance, setAttendance] = useState(() => initialAttendanceRecords.map((record) => ({ ...record })));
  const [timetable] = useState(() => initialTimetableEntries.map((record) => ({ ...record })));
  const [homework, setHomework] = useState(() => initialHomeworkAssignments.map((record) => ({ ...record })));
  const [assessments, setAssessments] = useState(() => initialAssessments.map((record) => ({ ...record })));
  const [scores, setScores] = useState(() => initialAssessmentScores.map((record) => ({ ...record })));

  const setAttendanceStatus = useCallback(
    (schoolId: string, classId: string, studentId: string, date: string, status: AttendanceRecord["status"]) => {
      setAttendance((records) => {
        const existing = records.find((record) =>
          record.schoolId === schoolId &&
          record.classId === classId &&
          record.studentId === studentId &&
          record.date === date,
        );
        if (existing) {
          return records.map((record) => record.id === existing.id ? { ...record, status } : record);
        }
        return [
          ...records,
          {
            id: `attendance-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            schoolId,
            classId,
            studentId,
            date,
            status,
            note: "",
            markedBy: "Current user",
          },
        ];
      });
    },
    [],
  );

  const saveHomework = useCallback((schoolId: string, input: Omit<HomeworkAssignment, "id" | "schoolId">) => {
    const record = { ...input, id: `homework-${Date.now()}`, schoolId };
    setHomework((records) => [record, ...records]);
    return record;
  }, []);

  const saveAssessment = useCallback((schoolId: string, input: Omit<Assessment, "id" | "schoolId">) => {
    const record = { ...input, id: `assessment-${Date.now()}`, schoolId };
    setAssessments((records) => [record, ...records]);
    return record;
  }, []);

  const saveScore = useCallback((schoolId: string, assessmentId: string, studentId: string, marks: number) => {
    setScores((records) => {
      const existing = records.find((record) =>
        record.schoolId === schoolId &&
        record.assessmentId === assessmentId &&
        record.studentId === studentId,
      );
      if (existing) {
        return records.map((record) => record.id === existing.id ? { ...record, marks } : record);
      }
      return [
        ...records,
        {
          id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          schoolId,
          assessmentId,
          studentId,
          marks,
          comment: "",
        },
      ];
    });
  }, []);

  return (
    <TeachingOperationsContext.Provider value={{
      attendance,
      timetable,
      homework,
      assessments,
      scores,
      setAttendanceStatus,
      saveHomework,
      saveAssessment,
      saveScore,
    }}>
      {children}
    </TeachingOperationsContext.Provider>
  );
}

export function useTeachingOperations() {
  const value = useContext(TeachingOperationsContext);
  if (!value) throw new Error("useTeachingOperations must be used within TeachingOperationsProvider");
  return value;
}
