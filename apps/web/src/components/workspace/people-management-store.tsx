"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useStudentManagement } from "./student-management-store";
import {
  initialAssignments,
  initialDepartments,
  initialEmployees,
  type Department,
  type EmployeeInput,
  type EmployeeRecord,
  type EmploymentHistoryEntry,
  type EmploymentStatus,
  type GuardianRecord,
  type StaffActivity,
  type TeacherAssignment,
} from "./people-management-model";
import type { StudentGuardian } from "./student-management-model";

interface SaveGuardianInput {
  schoolId: string;
  studentId: string;
  fullName: string;
  relationship: string;
  phone: string;
  email: string;
  address: string;
  occupation: string;
  isPrimary: boolean;
  isEmergencyContact: boolean;
}

interface LifecycleInput {
  effectiveDate: string;
  newPosition: string;
  newStatus: EmploymentStatus;
  reason: string;
  notes: string;
}

interface PeopleManagementValue {
  employees: EmployeeRecord[];
  departments: Department[];
  assignments: TeacherAssignment[];
  guardians: GuardianRecord[];
  activities: StaffActivity[];
  saveEmployee: (input: EmployeeInput, actor: string) => EmployeeRecord;
  verifyEmployee: (schoolId: string, employeeId: string, actor: string) => void;
  saveDepartment: (department: Department, actor: string) => void;
  archiveDepartment: (schoolId: string, departmentId: string) => void;
  assignTeacher: (
    assignment: Omit<TeacherAssignment, "id"> & { id?: string },
    actor: string,
  ) => void;
  recordLifecycle: (
    schoolId: string,
    employeeId: string,
    input: LifecycleInput,
    actor: string,
  ) => void;
  addGuardian: (input: SaveGuardianInput, actor: string) => GuardianRecord;
  updateGuardian: (
    schoolId: string,
    studentId: string,
    guardianId: string,
    updates: Partial<SaveGuardianInput>,
    actor: string,
  ) => void;
}

const PeopleManagementContext = createContext<
  PeopleManagementValue | undefined
>(undefined);

function todayISO() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Accra",
  });
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function initialsForSchool(schoolId: string) {
  return schoolId === "cape-coast-horizon" ? "CH" : "AR";
}

function makeEmployeeIdentifier(
  employees: EmployeeRecord[],
  schoolId: string,
  kind: EmployeeRecord["kind"],
) {
  const schoolPrefix = initialsForSchool(schoolId);
  const kindPrefix = kind === "teacher" ? "TCH" : "STA";
  const count =
    employees.filter(
      (person) => person.schoolId === schoolId && person.kind === kind,
    ).length + 1;
  return `${schoolPrefix}-${kindPrefix}-${String(count).padStart(4, "0")}`;
}

function activity(
  schoolId: string,
  actor: string,
  action: string,
): StaffActivity {
  return {
    id: makeId("staff-activity"),
    schoolId,
    actor,
    action,
    date: todayISO(),
  };
}

function cloneEmployee(employee: EmployeeRecord): EmployeeRecord {
  return {
    ...employee,
    qualifiedSubjects: [...employee.qualifiedSubjects],
    assignedClasses: [...employee.assignedClasses],
    assignedSubjects: [...employee.assignedSubjects],
    qualifications: [...employee.qualifications],
    documents: employee.documents.map((document) => ({ ...document })),
    employmentHistory: employee.employmentHistory.map((event) => ({
      ...event,
    })),
    activityHistory: [...employee.activityHistory],
  };
}

export function PeopleManagementProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { students, updateStudent } = useStudentManagement();
  const [employees, setEmployees] = useState(
    initialEmployees.map(cloneEmployee),
  );
  const [departments, setDepartments] = useState(
    initialDepartments.map((department) => ({ ...department })),
  );
  const [assignments, setAssignments] = useState(
    initialAssignments.map((assignment) => ({
      ...assignment,
      subjects: [...assignment.subjects],
    })),
  );
  const [activities, setActivities] = useState<StaffActivity[]>([
    {
      id: "staff-activity-1",
      schoolId: "akwapim-ridge",
      actor: "Esi Boateng",
      action: "Verified Abena Frimpong's NTC licence",
      date: "2026-12-19",
    },
    {
      id: "staff-activity-2",
      schoolId: "akwapim-ridge",
      actor: "Kofi Asare",
      action: "Assigned Primary 5 A to Abena Frimpong",
      date: "2026-12-18",
    },
    {
      id: "staff-activity-3",
      schoolId: "cape-coast-horizon",
      actor: "School Administrator",
      action: "Registered Esi Quayson as Librarian",
      date: "2026-12-16",
    },
  ]);

  const guardians = useMemo(
    () =>
      students.flatMap((student) =>
        student.guardians.map((guardian) => ({
          ...guardian,
          recordId: `${student.id}:${guardian.id}`,
          schoolId: student.schoolId,
          studentId: student.id,
          studentName: [student.firstName, student.middleName, student.surname]
            .filter(Boolean)
            .join(" "),
        })),
      ),
    [students],
  );

  const saveEmployee = useCallback(
    (input: EmployeeInput, actor: string) => {
      const current = input.id
        ? employees.find(
            (person) =>
              person.id === input.id && person.schoolId === input.schoolId,
          )
        : undefined;
      if (input.id && !current) {
        throw new Error("The employee record does not belong to this school.");
      }
      if (
        !input.isDraft &&
        (!input.firstName.trim() || !input.surname.trim())
      ) {
        throw new Error("Enter the employee's first name and surname.");
      }
      if (
        input.departmentId &&
        !departments.some(
          (department) =>
            department.schoolId === input.schoolId &&
            department.id === input.departmentId &&
            !department.isArchived,
        )
      ) {
        throw new Error("Choose an active department in this school.");
      }

      const employeeId = current?.id ?? makeId(input.kind);
      const staffId =
        current?.staffId ??
        makeEmployeeIdentifier(employees, input.schoolId, "staff");
      const teacherId =
        input.kind === "teacher"
          ? (current?.teacherId ??
            makeEmployeeIdentifier(employees, input.schoolId, "teacher"))
          : "";
      const initialAppointment =
        !input.isDraft && (!current || current.isDraft);
      const initialHistory: EmploymentHistoryEntry[] = initialAppointment
        ? [
            {
              id: makeId("employment-history"),
              effectiveDate: input.employmentDate || todayISO(),
              previousPosition: current?.jobTitle ?? "Not employed",
              newPosition: input.jobTitle || "Position not recorded",
              previousStatus: current?.status ?? input.status,
              newStatus: input.status,
              reason: "New employment",
              notes:
                "Initial appointment recorded in the school staff register.",
              actor,
            },
          ]
        : [];
      const employeeRecord: EmployeeRecord = {
        ...input,
        id: employeeId,
        schoolId: input.schoolId,
        staffId,
        teacherId,
        employmentHistory: [
          ...initialHistory,
          ...(current?.employmentHistory ?? []),
        ],
        activityHistory: [
          `${current ? "Profile updated" : "Registration created"} · ${todayISO()}`,
          ...(current?.activityHistory ?? []),
        ],
        isVerified: current?.isVerified ?? false,
      };

      const hasEmploymentChange =
        current &&
        !initialAppointment &&
        (current.jobTitle !== employeeRecord.jobTitle ||
          current.departmentId !== employeeRecord.departmentId ||
          current.status !== employeeRecord.status ||
          current.employmentType !== employeeRecord.employmentType);
      if (hasEmploymentChange) {
        const history: EmploymentHistoryEntry = {
          id: makeId("employment-history"),
          effectiveDate: todayISO(),
          previousPosition: current.jobTitle,
          newPosition: employeeRecord.jobTitle,
          previousStatus: current.status,
          newStatus: employeeRecord.status,
          reason: "Employment details updated",
          notes: [
            current.departmentId !== employeeRecord.departmentId
              ? `Department ${current.departmentId || "unassigned"} → ${employeeRecord.departmentId || "unassigned"}.`
              : "",
            current.employmentType !== employeeRecord.employmentType
              ? `Employment type ${current.employmentType} → ${employeeRecord.employmentType}.`
              : "",
            "Updated from the employee profile.",
          ]
            .filter(Boolean)
            .join(" "),
          actor,
        };
        employeeRecord.employmentHistory = [
          history,
          ...employeeRecord.employmentHistory,
        ];
      }

      setEmployees((currentEmployees) =>
        current
          ? currentEmployees.map((person) =>
              person.id === current.id && person.schoolId === input.schoolId
                ? employeeRecord
                : person,
            )
          : [...currentEmployees, employeeRecord],
      );
      setActivities((currentActivities) => [
        activity(
          input.schoolId,
          actor,
          `${current ? "Updated" : "Registered"} ${input.kind} ${
            [input.firstName, input.surname].filter(Boolean).join(" ") ||
            "draft profile"
          }`,
        ),
        ...currentActivities,
      ]);
      return employeeRecord;
    },
    [departments, employees],
  );

  const saveDepartment = useCallback(
    (department: Department, actor: string) => {
      if (!department.name.trim()) {
        throw new Error("Enter a department name.");
      }
      const duplicate = departments.some(
        (item) =>
          item.schoolId === department.schoolId &&
          item.id !== department.id &&
          item.name.trim().toLocaleLowerCase() ===
            department.name.trim().toLocaleLowerCase(),
      );
      if (duplicate) {
        throw new Error("A department with this name already exists.");
      }
      if (
        department.headEmployeeId &&
        !employees.some(
          (person) =>
            person.schoolId === department.schoolId &&
            person.id === department.headEmployeeId,
        )
      ) {
        throw new Error("The department head must belong to this school.");
      }
      const exists = departments.some(
        (item) =>
          item.schoolId === department.schoolId && item.id === department.id,
      );
      setDepartments((current) =>
        exists
          ? current.map((item) =>
              item.schoolId === department.schoolId && item.id === department.id
                ? { ...department, name: department.name.trim() }
                : item,
            )
          : [...current, { ...department, name: department.name.trim() }],
      );
      setActivities((current) => [
        activity(
          department.schoolId,
          actor,
          `${exists ? "Updated" : "Created"} ${department.name} department`,
        ),
        ...current,
      ]);
    },
    [departments, employees],
  );

  const verifyEmployee = useCallback(
    (schoolId: string, employeeId: string, actor: string) => {
      const person = employees.find(
        (item) => item.schoolId === schoolId && item.id === employeeId,
      );
      if (!person) {
        throw new Error("The employee record does not belong to this school.");
      }
      setEmployees((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === employeeId
            ? {
                ...item,
                isVerified: true,
                activityHistory: [
                  `Record verified · ${todayISO()}`,
                  ...item.activityHistory,
                ],
              }
            : item,
        ),
      );
      setActivities((current) => [
        activity(
          schoolId,
          actor,
          `Verified ${person.firstName} ${person.surname}`,
        ),
        ...current,
      ]);
    },
    [employees],
  );

  const archiveDepartment = useCallback(
    (schoolId: string, departmentId: string) => {
      const department = departments.find(
        (item) => item.schoolId === schoolId && item.id === departmentId,
      );
      if (!department) {
        throw new Error("The department does not belong to this school.");
      }
      if (
        employees.some(
          (person) =>
            person.schoolId === schoolId &&
            person.departmentId === departmentId &&
            person.status !== "Resigned" &&
            person.status !== "Terminated" &&
            person.status !== "Retired",
        )
      ) {
        throw new Error("Move current department members before archiving it.");
      }
      setDepartments((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === departmentId
            ? { ...item, isArchived: true, headEmployeeId: "" }
            : item,
        ),
      );
    },
    [departments, employees],
  );

  const assignTeacher = useCallback(
    (
      assignment: Omit<TeacherAssignment, "id"> & { id?: string },
      actor: string,
    ) => {
      const teacher = employees.find(
        (person) =>
          person.schoolId === assignment.schoolId &&
          person.id === assignment.teacherId &&
          person.kind === "teacher" &&
          person.status === "Active",
      );
      if (!teacher) {
        throw new Error("Choose an active teacher from this school.");
      }
      if (!assignment.className.trim() || !assignment.subjects.length) {
        throw new Error("Choose a class and at least one subject.");
      }
      const editing = assignment.id
        ? assignments.find(
            (item) =>
              item.id === assignment.id &&
              item.schoolId === assignment.schoolId,
          )
        : undefined;
      if (assignment.id && !editing) {
        throw new Error("The assignment does not belong to this school.");
      }
      const duplicateTarget = assignments.find(
        (item) =>
          item.schoolId === assignment.schoolId &&
          item.teacherId === assignment.teacherId &&
          item.className === assignment.className &&
          item.academicYear === assignment.academicYear &&
          item.term === assignment.term &&
          item.id !== editing?.id,
      );
      if (editing && duplicateTarget) {
        throw new Error(
          "This teacher already has an assignment for that class and term.",
        );
      }
      const classTeacherConflict =
        assignment.isClassTeacher &&
        assignments.some(
          (item) =>
            item.schoolId === assignment.schoolId &&
            item.className === assignment.className &&
            item.academicYear === assignment.academicYear &&
            item.term === assignment.term &&
            item.isClassTeacher &&
            item.teacherId !== assignment.teacherId &&
            item.id !== editing?.id,
        );
      if (classTeacherConflict) {
        throw new Error(
          "This class already has a class teacher for the selected term.",
        );
      }
      const subjectConflict = assignment.subjects.some((subject) =>
        assignments.some(
          (item) =>
            item.schoolId === assignment.schoolId &&
            item.className === assignment.className &&
            item.academicYear === assignment.academicYear &&
            item.term === assignment.term &&
            item.teacherId !== assignment.teacherId &&
            item.id !== editing?.id &&
            item.subjects.includes(subject),
        ),
      );
      if (subjectConflict) {
        throw new Error(
          "A different teacher already has one of these subjects for this class and term.",
        );
      }
      const existing =
        editing ??
        assignments.find(
          (item) =>
            item.schoolId === assignment.schoolId &&
            item.teacherId === assignment.teacherId &&
            item.className === assignment.className &&
            item.academicYear === assignment.academicYear &&
            item.term === assignment.term,
        );
      const nextAssignment = editing
        ? { ...assignment, id: editing.id }
        : existing
          ? {
              ...existing,
              ...assignment,
              id: existing.id,
              subjects: Array.from(
                new Set([...existing.subjects, ...assignment.subjects]),
              ),
              isClassTeacher:
                existing.isClassTeacher || assignment.isClassTeacher,
            }
          : { ...assignment, id: makeId("assignment") };
      const nextAssignments = existing
        ? assignments.map((item) =>
            item.id === existing.id ? nextAssignment : item,
          )
        : [...assignments, nextAssignment];
      setAssignments(nextAssignments);
      const affectedTeacherIds = new Set(
        [existing?.teacherId, assignment.teacherId].filter(
          (teacherId): teacherId is string => Boolean(teacherId),
        ),
      );
      setEmployees((current) =>
        current.map((person) => {
          if (
            person.schoolId !== assignment.schoolId ||
            !affectedTeacherIds.has(person.id)
          ) {
            return person;
          }
          const teacherAssignments = nextAssignments.filter(
            (item) =>
              item.schoolId === assignment.schoolId &&
              item.teacherId === person.id,
          );
          return {
            ...person,
            assignedClasses: Array.from(
              new Set(teacherAssignments.map((item) => item.className)),
            ),
            assignedSubjects: Array.from(
              new Set(teacherAssignments.flatMap((item) => item.subjects)),
            ),
            activityHistory: [
              `Teaching assignment updated · ${todayISO()}`,
              ...person.activityHistory,
            ],
          };
        }),
      );
      setActivities((current) => [
        activity(
          assignment.schoolId,
          actor,
          `${editing ? "Updated" : "Assigned"} ${teacher.firstName} ${teacher.surname} ${editing ? "in" : "to"} ${assignment.className}`,
        ),
        ...current,
      ]);
    },
    [assignments, employees],
  );

  const recordLifecycle = useCallback(
    (
      schoolId: string,
      employeeId: string,
      input: LifecycleInput,
      actor: string,
    ) => {
      const current = employees.find(
        (person) => person.schoolId === schoolId && person.id === employeeId,
      );
      if (!current) {
        throw new Error("The employee record does not belong to this school.");
      }
      if (!input.reason.trim()) {
        throw new Error("Enter a reason for this employment change.");
      }
      const entry: EmploymentHistoryEntry = {
        id: makeId("employment-history"),
        effectiveDate: input.effectiveDate,
        previousPosition: current.jobTitle,
        newPosition: input.newPosition.trim() || current.jobTitle,
        previousStatus: current.status,
        newStatus: input.newStatus,
        reason: input.reason.trim(),
        notes: input.notes.trim(),
        actor,
      };
      setEmployees((currentEmployees) =>
        currentEmployees.map((person) =>
          person.schoolId === schoolId && person.id === employeeId
            ? {
                ...person,
                jobTitle: entry.newPosition,
                status: entry.newStatus,
                employmentHistory: [entry, ...person.employmentHistory],
                activityHistory: [
                  `${entry.reason} · ${entry.effectiveDate}`,
                  ...person.activityHistory,
                ],
              }
            : person,
        ),
      );
      setActivities((currentActivities) => [
        activity(
          schoolId,
          actor,
          `Recorded ${entry.reason.toLocaleLowerCase()} for ${current.firstName} ${current.surname}`,
        ),
        ...currentActivities,
      ]);
    },
    [employees],
  );

  const addGuardian = useCallback(
    (input: SaveGuardianInput, actor: string) => {
      const student = students.find(
        (item) =>
          item.schoolId === input.schoolId && item.id === input.studentId,
      );
      if (!student) {
        throw new Error("Choose a learner in this school.");
      }
      if (!input.fullName.trim() || !input.relationship.trim()) {
        throw new Error("Enter the guardian's name and relationship.");
      }
      if (!/^(?:\+?233|0)\d{9}$/.test(input.phone.replace(/[\s-]/g, ""))) {
        throw new Error("Enter a valid Ghanaian guardian phone number.");
      }
      const guardian: StudentGuardian = {
        id: makeId("guardian"),
        fullName: input.fullName.trim(),
        relationship: input.relationship.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        address: input.address.trim(),
        occupation: input.occupation.trim(),
        isPrimary: input.isPrimary,
        isEmergencyContact: input.isEmergencyContact,
      };
      const linkedGuardians = student.guardians.map((item) =>
        guardian.isPrimary ? { ...item, isPrimary: false } : item,
      );
      updateStudent(
        input.schoolId,
        input.studentId,
        { guardians: [...linkedGuardians, guardian] },
        actor,
      );
      setActivities((current) => [
        activity(
          input.schoolId,
          actor,
          `Added guardian for ${student.firstName} ${student.surname}`,
        ),
        ...current,
      ]);
      return {
        ...guardian,
        recordId: `${student.id}:${guardian.id}`,
        schoolId: student.schoolId,
        studentId: student.id,
        studentName: [student.firstName, student.middleName, student.surname]
          .filter(Boolean)
          .join(" "),
      };
    },
    [students, updateStudent],
  );

  const updateGuardian = useCallback(
    (
      schoolId: string,
      studentId: string,
      guardianId: string,
      updates: Partial<SaveGuardianInput>,
      actor: string,
    ) => {
      const student = students.find(
        (item) => item.schoolId === schoolId && item.id === studentId,
      );
      const guardian = student?.guardians.find(
        (item) => item.id === guardianId,
      );
      if (!student || !guardian) {
        throw new Error("The guardian record does not belong to this school.");
      }
      if (
        updates.phone &&
        !/^(?:\+?233|0)\d{9}$/.test(updates.phone.replace(/[\s-]/g, ""))
      ) {
        throw new Error("Enter a valid Ghanaian guardian phone number.");
      }
      const {
        fullName,
        relationship,
        phone,
        email,
        address,
        occupation,
        isPrimary,
        isEmergencyContact,
      } = updates;
      const updatedGuardians = student.guardians.map((item) =>
        item.id === guardianId
          ? {
              ...item,
              fullName: fullName?.trim() ?? item.fullName,
              relationship: relationship?.trim() ?? item.relationship,
              phone: phone?.trim() ?? item.phone,
              email: email?.trim() ?? item.email,
              address: address?.trim() ?? item.address,
              occupation: occupation?.trim() ?? item.occupation,
              isPrimary: isPrimary ?? item.isPrimary,
              isEmergencyContact: isEmergencyContact ?? item.isEmergencyContact,
            }
          : isPrimary
            ? { ...item, isPrimary: false }
            : item,
      );
      updateStudent(
        schoolId,
        studentId,
        { guardians: updatedGuardians },
        actor,
      );
      setActivities((current) => [
        activity(
          schoolId,
          actor,
          `Updated guardian record for ${student.firstName} ${student.surname}`,
        ),
        ...current,
      ]);
    },
    [students, updateStudent],
  );

  const value = useMemo(
    () => ({
      employees,
      departments,
      assignments,
      guardians,
      activities,
      saveEmployee,
      verifyEmployee,
      saveDepartment,
      archiveDepartment,
      assignTeacher,
      recordLifecycle,
      addGuardian,
      updateGuardian,
    }),
    [
      employees,
      departments,
      assignments,
      guardians,
      activities,
      saveEmployee,
      verifyEmployee,
      saveDepartment,
      archiveDepartment,
      assignTeacher,
      recordLifecycle,
      addGuardian,
      updateGuardian,
    ],
  );

  return (
    <PeopleManagementContext.Provider value={value}>
      {children}
    </PeopleManagementContext.Provider>
  );
}

export function usePeopleManagement() {
  const value = useContext(PeopleManagementContext);
  if (!value) {
    throw new Error(
      "usePeopleManagement must be used within PeopleManagementProvider.",
    );
  }
  return value;
}
