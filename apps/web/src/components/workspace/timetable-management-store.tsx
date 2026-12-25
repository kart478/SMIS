"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import {
  initialTimetablePeriods,
  initialTimetableSettings,
  type TimetableConflict,
  type TimetableLesson,
  type TimetablePeriod,
  type TimetableSettings,
  type WeekDay,
} from "./timetable-management-model";

export interface TimetableLessonInput {
  id?: string;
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
}

interface TimetableManagementValue {
  settings: TimetableSettings[];
  periods: Record<string, TimetablePeriod[]>;
  lessons: TimetableLesson[];
  saveSettings: (schoolId: string, settings: TimetableSettings) => void;
  savePeriods: (schoolId: string, periods: TimetablePeriod[]) => void;
  saveLesson: (schoolId: string, input: TimetableLessonInput) => { lesson: TimetableLesson; conflicts: TimetableConflict[] };
  removeLesson: (schoolId: string, lessonId: string) => void;
  getConflicts: (schoolId: string, lesson: TimetableLessonInput) => TimetableConflict[];
  publish: (schoolId: string, academicYearId: string, termId: string, classId: string) => TimetableConflict[];
  copyToClass: (schoolId: string, sourceClassId: string, targetClassId: string, academicYearId: string, termId: string) => void;
}

const TimetableContext = createContext<TimetableManagementValue | undefined>(undefined);

export function TimetableManagementProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(() =>
    initialTimetableSettings.map((record) => ({
      ...record,
      operatingDays: [...record.operatingDays],
      levelSchedules: { ...record.levelSchedules },
    })),
  );
  const [periods, setPeriods] = useState<Record<string, TimetablePeriod[]>>(() =>
    Object.fromEntries(Object.entries(initialTimetablePeriods).map(([key, value]) =>
      [key, value.map((period) => ({ ...period }))],
    )),
  );
  const [lessons, setLessons] = useState<TimetableLesson[]>([
    { id: "lesson-1", schoolId: "akwapim-ridge", academicYearId: "ay-2026-27", termId: "term-ar-t1", classId: "class-primary5-a", subjectId: "subject-mathematics", teacherId: "ar-teacher-kofi", classroom: "P5-A", day: "Monday", periodId: "p1", startTime: "07:30", endTime: "08:10", status: "published" },
    { id: "lesson-2", schoolId: "akwapim-ridge", academicYearId: "ay-2026-27", termId: "term-ar-t1", classId: "class-primary5-a", subjectId: "subject-english", teacherId: "ar-teacher-abena", classroom: "P5-A", day: "Monday", periodId: "p2", startTime: "08:10", endTime: "08:50", status: "published" },
    { id: "lesson-3", schoolId: "akwapim-ridge", academicYearId: "ay-2026-27", termId: "term-ar-t1", classId: "class-primary5-a", subjectId: "subject-science", teacherId: "ar-teacher-kofi", classroom: "Science Lab", day: "Tuesday", periodId: "p3", startTime: "08:50", endTime: "09:30", status: "draft" },
  ]);

  const getConflicts = useCallback((schoolId: string, input: TimetableLessonInput): TimetableConflict[] => {
    const conflicts: TimetableConflict[] = [];
    if (!input.academicYearId || !input.termId || !input.classId || !input.subjectId || !input.teacherId || !input.periodId) {
      return [{ type: "time", message: "Complete the academic year, term, class, subject, teacher and period." }];
    }
    if (input.endTime <= input.startTime) {
      conflicts.push({ type: "time", message: "The end time must be later than the start time." });
    }
    lessons.filter((lesson) =>
      lesson.schoolId === schoolId &&
      lesson.academicYearId === input.academicYearId &&
      lesson.termId === input.termId &&
      lesson.day === input.day &&
      lesson.id !== input.id,
    ).forEach((lesson) => {
      const overlaps = input.startTime < lesson.endTime && input.endTime > lesson.startTime;
      if (!overlaps) return;
      if (lesson.classId === input.classId) {
        conflicts.push({ type: "class", message: `${lesson.classId} already has a lesson at this time.`, lessonId: lesson.id });
      }
      if (lesson.teacherId === input.teacherId) {
        conflicts.push({ type: "teacher", message: `This teacher is already assigned at ${lesson.startTime}-${lesson.endTime}.`, lessonId: lesson.id });
      }
      if (input.classroom && lesson.classroom.trim().toLowerCase() === input.classroom.trim().toLowerCase()) {
        conflicts.push({ type: "classroom", message: `${input.classroom} is assigned to another class at this time.`, lessonId: lesson.id });
      }
    });
    return conflicts;
  }, [lessons]);

  const saveLesson = useCallback((schoolId: string, input: TimetableLessonInput) => {
    const conflicts = getConflicts(schoolId, input);
    if (conflicts.length) {
      throw Object.assign(new Error(conflicts.map((conflict) => conflict.message).join(" ")), { conflicts });
    }
    const existing = input.id ? lessons.find((lesson) => lesson.id === input.id && lesson.schoolId === schoolId) : undefined;
    const lesson: TimetableLesson = {
      ...input,
      id: existing?.id ?? `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      schoolId,
      status: "draft",
    };
    setLessons((current) => existing
      ? current.map((item) => item.id === existing.id ? lesson : item)
      : [...current, lesson],
    );
    return { lesson, conflicts: [] };
  }, [getConflicts, lessons]);

  const removeLesson = useCallback((schoolId: string, lessonId: string) => {
    setLessons((current) => current.filter((lesson) => lesson.schoolId !== schoolId || lesson.id !== lessonId));
  }, []);

  const saveSettings = useCallback((schoolId: string, next: TimetableSettings) => {
    setSettings((current) => [
      ...current.filter((record) => record.schoolId !== schoolId),
      { ...next, schoolId, operatingDays: [...next.operatingDays], levelSchedules: { ...next.levelSchedules } },
    ]);
  }, []);

  const savePeriods = useCallback((schoolId: string, next: TimetablePeriod[]) => {
    setPeriods((current) => ({ ...current, [schoolId]: next.map((period) => ({ ...period })) }));
  }, []);

  const publish = useCallback((schoolId: string, academicYearId: string, termId: string, classId: string) => {
    const targets = lessons.filter((lesson) =>
      lesson.schoolId === schoolId &&
      lesson.academicYearId === academicYearId &&
      lesson.termId === termId &&
      lesson.classId === classId,
    );
    const conflicts = targets.flatMap((lesson) => getConflicts(schoolId, lesson));
    if (conflicts.length) return conflicts;
    if (!targets.length) return [{ type: "time" as const, message: "Add at least one lesson before publishing." }];
    setLessons((current) => current.map((lesson) =>
      targets.some((target) => target.id === lesson.id) ? { ...lesson, status: "published" } : lesson,
    ));
    return [];
  }, [getConflicts, lessons]);

  const copyToClass = useCallback((schoolId: string, sourceClassId: string, targetClassId: string, academicYearId: string, termId: string) => {
    setLessons((current) => {
      const sourceLessons = current.filter((lesson) =>
        lesson.schoolId === schoolId &&
        lesson.classId === sourceClassId &&
        lesson.academicYearId === academicYearId &&
        lesson.termId === termId,
      );
      const additions = sourceLessons.map((lesson) => ({
        ...lesson,
        id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        classId: targetClassId,
        status: "draft" as const,
      })).filter((lesson) => {
        const conflicts = getConflicts(schoolId, lesson);
        return conflicts.length === 0;
      });
      return [...current, ...additions];
    });
  }, [getConflicts]);

  return (
    <TimetableContext.Provider value={{ settings, periods, lessons, saveSettings, savePeriods, saveLesson, removeLesson, getConflicts, publish, copyToClass }}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetableManagement() {
  const context = useContext(TimetableContext);
  if (!context) throw new Error("useTimetableManagement must be used within TimetableManagementProvider");
  return context;
}
