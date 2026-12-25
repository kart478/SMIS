"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import {
  initialAttendanceSettings,
  type AttendanceAuditEntry,
  type AttendanceSession,
  type AttendanceSettings,
  type AttendanceStatus,
  type PersonAttendanceRecord,
} from "./attendance-management-model";

interface AttendanceManagementValue {
  sessions: AttendanceSession[];
  records: PersonAttendanceRecord[];
  settings: AttendanceSettings[];
  ensureSession: (
    schoolId: string,
    personType: "student" | "staff",
    academicYearId: string,
    termId: string,
    date: string,
    classId?: string,
  ) => AttendanceSession;
  setRecordStatus: (
    schoolId: string,
    sessionId: string,
    personId: string,
    personType: "student" | "staff",
    status: AttendanceStatus,
    remark?: string,
  ) => void;
  completeSession: (schoolId: string, sessionId: string, actor: string) => void;
  submitExplanation: (
    schoolId: string,
    recordId: string,
    explanation: string,
  ) => void;
  reviewExplanation: (
    schoolId: string,
    recordId: string,
    decision: "approved" | "rejected",
  ) => void;
  saveSettings: (schoolId: string, settings: AttendanceSettings) => void;
}

const AttendanceContext = createContext<AttendanceManagementValue | undefined>(undefined);

export function AttendanceManagementProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [records, setRecords] = useState<PersonAttendanceRecord[]>([]);
  const [settings, setSettings] = useState(() =>
    initialAttendanceSettings.map((record) => ({
      ...record,
      attendanceDays: [...record.attendanceDays],
    })),
  );

  const ensureSession = useCallback((
    schoolId: string,
    personType: "student" | "staff",
    academicYearId: string,
    termId: string,
    date: string,
    classId?: string,
  ) => {
    const found = sessions.find((session) =>
      session.schoolId === schoolId &&
      session.personType === personType &&
      session.academicYearId === academicYearId &&
      session.termId === termId &&
      session.date === date &&
      (session.classId ?? "") === (classId ?? ""),
    );
    if (found) return found;
    const session: AttendanceSession = {
      id: `attendance-session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      schoolId,
      personType,
      academicYearId,
      termId,
      classId,
      date,
      status: "draft",
      completedBy: "",
    };
    setSessions((current) => [...current, session]);
    return session;
  }, [sessions]);

  const setRecordStatus = useCallback((
    schoolId: string,
    sessionId: string,
    personId: string,
    personType: "student" | "staff",
    status: AttendanceStatus,
    remark = "",
  ) => {
    if (!sessionId) throw new Error("This attendance session is not available.");
    setRecords((current) => {
      const existing = current.find((record) =>
        record.schoolId === schoolId &&
        record.sessionId === sessionId &&
        record.personId === personId &&
        record.personType === personType,
      );
      if (existing) {
        if (existing.status === status && existing.remark === remark) return current;
        const audit: AttendanceAuditEntry = {
          id: `attendance-audit-${Date.now()}`,
          changedAt: new Date().toISOString(),
          changedBy: "Current user",
          previousStatus: existing.status,
          nextStatus: status,
          reason: remark || "Status corrected",
        };
        return current.map((record) =>
          record.id === existing.id
            ? { ...record, status, remark, audit: [...record.audit, audit] }
            : record,
        );
      }
      return [
        ...current,
        {
          id: `attendance-record-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          schoolId,
          sessionId,
          personId,
          personType,
          status,
          remark,
          explanationVerified: false,
          audit: [],
        },
      ];
    });
  }, [sessions]);

  const completeSession = useCallback((schoolId: string, sessionId: string, actor: string) => {
    setSessions((current) => current.map((session) =>
      session.id === sessionId && session.schoolId === schoolId
        ? { ...session, status: "completed", completedAt: new Date().toISOString(), completedBy: actor }
        : session,
    ));
  }, []);

  const submitExplanation = useCallback((schoolId: string, recordId: string, explanation: string) => {
    setRecords((current) => current.map((record) =>
      record.id === recordId && record.schoolId === schoolId
        ? { ...record, absenceExplanation: explanation, explanationStatus: "pending" }
        : record,
    ));
  }, []);

  const reviewExplanation = useCallback((
    schoolId: string,
    recordId: string,
    decision: "approved" | "rejected",
  ) => {
    setRecords((current) => current.map((record) =>
      record.id === recordId && record.schoolId === schoolId
        ? {
            ...record,
            explanationStatus: decision,
            explanationVerified: decision === "approved",
          }
        : record,
    ));
  }, []);

  const saveSettings = useCallback((schoolId: string, next: AttendanceSettings) => {
    setSettings((current) => [
      ...current.filter((record) => record.schoolId !== schoolId),
      { ...next, schoolId, attendanceDays: [...next.attendanceDays] },
    ]);
  }, []);

  return (
    <AttendanceContext.Provider value={{
      sessions,
      records,
      settings,
      ensureSession,
      setRecordStatus,
      completeSession,
      submitExplanation,
      reviewExplanation,
      saveSettings,
    }}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendanceManagement() {
  const context = useContext(AttendanceContext);
  if (!context) throw new Error("useAttendanceManagement must be used within AttendanceManagementProvider");
  return context;
}
