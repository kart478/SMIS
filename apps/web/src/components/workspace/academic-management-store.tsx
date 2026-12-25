"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  initialAcademicAssignments,
  initialAcademicClasses,
  initialAcademicSubjects,
  initialAcademicTerms,
  initialAcademicYears,
  initialCalendarEvents,
  initialCurriculumConfigurations,
  type AcademicAssignment,
  type AcademicAssignmentInput,
  type AcademicClass,
  type AcademicClassInput,
  type AcademicSubject,
  type AcademicSubjectInput,
  type AcademicTerm,
  type AcademicTermInput,
  type AcademicYear,
  type AcademicYearInput,
  type CalendarEvent,
  type CalendarEventInput,
  type CurriculumConfiguration,
  type CurriculumInput,
} from "./academic-management-model";

interface AcademicManagementValue {
  academicYears: AcademicYear[];
  terms: AcademicTerm[];
  classes: AcademicClass[];
  subjects: AcademicSubject[];
  curriculum: CurriculumConfiguration[];
  assignments: AcademicAssignment[];
  calendarEvents: CalendarEvent[];
  saveAcademicYear: (
    schoolId: string,
    input: AcademicYearInput,
  ) => AcademicYear;
  saveTerm: (schoolId: string, input: AcademicTermInput) => AcademicTerm;
  saveClass: (schoolId: string, input: AcademicClassInput) => AcademicClass;
  archiveClass: (schoolId: string, classId: string) => void;
  saveSubject: (schoolId: string, input: AcademicSubjectInput) => AcademicSubject;
  archiveSubject: (schoolId: string, subjectId: string) => void;
  saveCurriculum: (
    schoolId: string,
    input: CurriculumInput,
  ) => CurriculumConfiguration;
  saveAssignment: (
    schoolId: string,
    input: AcademicAssignmentInput,
  ) => AcademicAssignment;
  removeAssignment: (schoolId: string, assignmentId: string) => void;
  saveCalendarEvent: (
    schoolId: string,
    input: CalendarEventInput,
  ) => CalendarEvent;
  removeCalendarEvent: (schoolId: string, eventId: string) => void;
}

const AcademicManagementContext =
  createContext<AcademicManagementValue | undefined>(undefined);

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function cloneYears(records: AcademicYear[]) {
  return records.map((record) => ({ ...record }));
}

export function AcademicManagementProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [academicYears, setAcademicYears] = useState(() =>
    cloneYears(initialAcademicYears),
  );
  const [terms, setTerms] = useState(() =>
    initialAcademicTerms.map((record) => ({ ...record })),
  );
  const [classes, setClasses] = useState(() =>
    initialAcademicClasses.map((record) => ({ ...record })),
  );
  const [subjects, setSubjects] = useState(() =>
    initialAcademicSubjects.map((record) => ({
      ...record,
      levels: [...record.levels],
      classIds: [...record.classIds],
    })),
  );
  const [curriculum, setCurriculum] = useState(() =>
    initialCurriculumConfigurations.map((record) => ({ ...record })),
  );
  const [assignments, setAssignments] = useState(() =>
    initialAcademicAssignments.map((record) => ({
      ...record,
      subjectIds: [...record.subjectIds],
    })),
  );
  const [calendarEvents, setCalendarEvents] = useState(() =>
    initialCalendarEvents.map((record) => ({ ...record })),
  );

  const saveAcademicYear = useCallback(
    (schoolId: string, input: AcademicYearInput) => {
      if (
        !input.name.trim() ||
        !input.openingDate ||
        !input.closingDate
      ) {
        throw new Error("Enter a name and opening and closing dates.");
      }
      if (input.closingDate < input.openingDate) {
        throw new Error("The closing date cannot precede the opening date.");
      }
      if (
        input.status === "active" &&
        academicYears.some(
          (year) =>
            year.schoolId === schoolId &&
            year.isActive &&
            year.id !== input.id,
        )
      ) {
        throw new Error(
          "Only one academic year can be active for this school.",
        );
      }
      const current = input.id
        ? academicYears.find(
            (year) => year.schoolId === schoolId && year.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This academic year does not belong to this school.");
      }
      const record: AcademicYear = {
        id: current?.id ?? makeId("academic-year"),
        schoolId,
        name: input.name.trim(),
        openingDate: input.openingDate,
        closingDate: input.closingDate,
        status: input.status,
        isActive: input.status === "active",
      };
      setAcademicYears((records) => [
        ...records
          .filter(
            (year) =>
              year.schoolId !== schoolId ||
              (input.status === "active" && year.isActive
                ? false
                : year.id !== record.id),
          )
          .map((year) =>
            year.schoolId === schoolId &&
            input.status === "active" &&
            year.isActive
              ? { ...year, isActive: false, status: "completed" as const }
              : year,
          ),
        record,
      ]);
      return record;
    },
    [academicYears],
  );

  const saveTerm = useCallback(
    (schoolId: string, input: AcademicTermInput) => {
      if (
        !input.academicYearId ||
        !input.openingDate ||
        !input.closingDate ||
        !input.vacationDate ||
        !input.reopeningDate
      ) {
        throw new Error("Complete the term dates and academic year.");
      }
      if (
        !academicYears.some(
          (year) =>
            year.schoolId === schoolId &&
            year.id === input.academicYearId,
        )
      ) {
        throw new Error("Select an academic year for this school.");
      }
      if (
        input.status === "active" &&
        terms.some(
          (term) =>
            term.schoolId === schoolId &&
            term.academicYearId === input.academicYearId &&
            term.status === "active" &&
            term.id !== input.id,
        )
      ) {
        throw new Error("Only one term can be active in an academic year.");
      }
      if (
        terms.some(
          (term) =>
            term.schoolId === schoolId &&
            term.academicYearId === input.academicYearId &&
            term.name === input.name &&
            term.id !== input.id,
        )
      ) {
        throw new Error("This term already exists in the selected academic year.");
      }
      if (
        input.closingDate < input.openingDate ||
        input.reopeningDate < input.vacationDate
      ) {
        throw new Error("Check that all term dates are in chronological order.");
      }
      const current = input.id
        ? terms.find(
            (term) => term.schoolId === schoolId && term.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This term does not belong to this school.");
      }
      const record: AcademicTerm = {
        id: current?.id ?? makeId("academic-term"),
        schoolId,
        academicYearId: input.academicYearId,
        name: input.name,
        openingDate: input.openingDate,
        closingDate: input.closingDate,
        vacationDate: input.vacationDate,
        reopeningDate: input.reopeningDate,
        status: input.status,
      };
      setTerms((records) =>
        current
          ? records.map((term) =>
              term.id === record.id ? record : term,
            )
          : [...records, record],
      );
      return record;
    },
    [academicYears, terms],
  );

  const saveClass = useCallback(
    (schoolId: string, input: AcademicClassInput) => {
      if (
        !input.name.trim() ||
        !input.grade.trim() ||
        !input.academicYearId ||
        input.capacity < 1
      ) {
        throw new Error("Enter a class name, grade, year and valid capacity.");
      }
      const current = input.id
        ? classes.find(
            (record) => record.schoolId === schoolId && record.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This class does not belong to this school.");
      }
      if (
        classes.some(
          (record) =>
            record.schoolId === schoolId &&
            record.academicYearId === input.academicYearId &&
            record.name.toLowerCase() === input.name.trim().toLowerCase() &&
            record.id !== input.id,
        )
      ) {
        throw new Error("A class with this name already exists for the academic year.");
      }
      const record: AcademicClass = {
        id: current?.id ?? makeId("academic-class"),
        schoolId,
        academicYearId: input.academicYearId,
        name: input.name.trim(),
        grade: input.grade.trim(),
        level: input.level,
        stream: input.stream,
        capacity: input.capacity,
        classTeacherId: input.classTeacherId,
        status: input.status,
      };
      setClasses((records) =>
        current
          ? records.map((item) => (item.id === record.id ? record : item))
          : [...records, record],
      );
      return record;
    },
    [classes],
  );

  const archiveClass = useCallback(
    (schoolId: string, classId: string) => {
      setClasses((records) =>
        records.map((record) =>
          record.schoolId === schoolId && record.id === classId
            ? { ...record, status: "archived" }
            : record,
        ),
      );
    },
    [],
  );

  const saveSubject = useCallback(
    (schoolId: string, input: AcademicSubjectInput) => {
      if (
        !input.name.trim() ||
        !input.code.trim() ||
        !input.learningArea.trim() ||
        input.levels.length === 0
      ) {
        throw new Error("Complete the subject name, code, learning area and levels.");
      }
      const code = input.code.trim().toUpperCase();
      if (
        subjects.some(
          (subject) =>
            subject.schoolId === schoolId &&
            subject.code.toLowerCase() === code.toLowerCase() &&
            subject.id !== input.id,
        )
      ) {
        throw new Error("This subject code is already in use.");
      }
      const current = input.id
        ? subjects.find(
            (subject) =>
              subject.schoolId === schoolId && subject.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This subject does not belong to this school.");
      }
      const record: AcademicSubject = {
        id: current?.id ?? makeId("subject"),
        schoolId,
        name: input.name.trim(),
        code,
        learningArea: input.learningArea.trim(),
        levels: [...input.levels],
        classIds: [...input.classIds],
        type: input.type,
        status: input.status,
      };
      setSubjects((records) =>
        current
          ? records.map((subject) =>
              subject.id === record.id ? record : subject,
            )
          : [...records, record],
      );
      return record;
    },
    [subjects],
  );

  const archiveSubject = useCallback(
    (schoolId: string, subjectId: string) => {
      setSubjects((records) =>
        records.map((subject) =>
          subject.schoolId === schoolId && subject.id === subjectId
            ? { ...subject, status: "archived" }
            : subject,
        ),
      );
    },
    [],
  );

  const saveCurriculum = useCallback(
    (schoolId: string, input: CurriculumInput) => {
      if (!input.academicYearId || !input.category.trim() || !input.subjectId) {
        throw new Error("Choose an academic year, subject and category.");
      }
      const current = input.id
        ? curriculum.find(
            (record) =>
              record.schoolId === schoolId && record.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This curriculum configuration does not belong to this school.");
      }
      if (
        !current &&
        curriculum.some(
          (record) =>
            record.schoolId === schoolId &&
            record.academicYearId === input.academicYearId &&
            record.level === input.level &&
            record.subjectId === input.subjectId,
        )
      ) {
        throw new Error("This subject is already configured for the level.");
      }
      const record: CurriculumConfiguration = {
        id: current?.id ?? makeId("curriculum"),
        schoolId,
        academicYearId: input.academicYearId,
        level: input.level,
        category: input.category.trim(),
        subjectId: input.subjectId,
        status: input.status,
        updatedAt: new Date().toLocaleDateString("en-CA", {
          timeZone: "Africa/Accra",
        }),
      };
      setCurriculum((records) =>
        current
          ? records.map((item) => (item.id === record.id ? record : item))
          : [...records, record],
      );
      return record;
    },
    [curriculum],
  );

  const saveAssignment = useCallback(
    (schoolId: string, input: AcademicAssignmentInput) => {
      if (
        !input.academicYearId ||
        !input.termId ||
        !input.teacherId ||
        !input.classId ||
        input.subjectIds.length === 0
      ) {
        throw new Error("Choose a teacher, class, term and at least one subject.");
      }
      if (
        input.isClassTeacher &&
        assignments.some(
          (assignment) =>
            assignment.schoolId === schoolId &&
            assignment.classId === input.classId &&
            assignment.termId === input.termId &&
            assignment.isClassTeacher &&
            assignment.id !== input.id,
        )
      ) {
        throw new Error("This class already has a class teacher for the selected term.");
      }
      if (
        assignments.some(
          (assignment) =>
            assignment.schoolId === schoolId &&
            assignment.termId === input.termId &&
            assignment.classId === input.classId &&
            assignment.teacherId === input.teacherId &&
            assignment.id !== input.id,
        )
      ) {
        throw new Error("This teacher is already assigned to the selected class and term.");
      }
      const current = input.id
        ? assignments.find(
            (assignment) =>
              assignment.schoolId === schoolId &&
              assignment.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This assignment does not belong to this school.");
      }
      const record: AcademicAssignment = {
        id: current?.id ?? makeId("academic-assignment"),
        schoolId,
        academicYearId: input.academicYearId,
        termId: input.termId,
        teacherId: input.teacherId,
        classId: input.classId,
        subjectIds: [...input.subjectIds],
        isClassTeacher: input.isClassTeacher,
      };
      setAssignments((records) =>
        current
          ? records.map((item) => (item.id === record.id ? record : item))
          : [...records, record],
      );
      return record;
    },
    [assignments],
  );

  const removeAssignment = useCallback(
    (schoolId: string, assignmentId: string) => {
      setAssignments((records) =>
        records.filter(
          (record) =>
            !(record.schoolId === schoolId && record.id === assignmentId),
        ),
      );
    },
    [],
  );

  const saveCalendarEvent = useCallback(
    (schoolId: string, input: CalendarEventInput) => {
      if (
        !input.title.trim() ||
        !input.academicYearId ||
        !input.startDate ||
        !input.endDate
      ) {
        throw new Error("Enter an event title, year and date range.");
      }
      if (input.endDate < input.startDate) {
        throw new Error("The event end date cannot precede the start date.");
      }
      const current = input.id
        ? calendarEvents.find(
            (event) => event.schoolId === schoolId && event.id === input.id,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("This calendar event does not belong to this school.");
      }
      const record: CalendarEvent = {
        id: current?.id ?? makeId("calendar-event"),
        schoolId,
        academicYearId: input.academicYearId,
        title: input.title.trim(),
        description: input.description.trim(),
        startDate: input.startDate,
        endDate: input.endDate,
        category: input.category,
      };
      setCalendarEvents((records) =>
        current
          ? records.map((event) => (event.id === record.id ? record : event))
          : [...records, record],
      );
      return record;
    },
    [calendarEvents],
  );

  const removeCalendarEvent = useCallback(
    (schoolId: string, eventId: string) => {
      setCalendarEvents((records) =>
        records.filter(
          (record) =>
            !(record.schoolId === schoolId && record.id === eventId),
        ),
      );
    },
    [],
  );

  return (
    <AcademicManagementContext.Provider
      value={{
        academicYears,
        terms,
        classes,
        subjects,
        curriculum,
        assignments,
        calendarEvents,
        saveAcademicYear,
        saveTerm,
        saveClass,
        archiveClass,
        saveSubject,
        archiveSubject,
        saveCurriculum,
        saveAssignment,
        removeAssignment,
        saveCalendarEvent,
        removeCalendarEvent,
      }}
    >
      {children}
    </AcademicManagementContext.Provider>
  );
}

export function useAcademicManagement() {
  const value = useContext(AcademicManagementContext);
  if (!value) {
    throw new Error(
      "useAcademicManagement must be used within AcademicManagementProvider.",
    );
  }
  return value;
}
