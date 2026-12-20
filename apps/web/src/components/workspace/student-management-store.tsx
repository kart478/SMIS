"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createAdmissionNumber,
  getClassById,
  getNextClass,
  getStudentFullName,
  initialAdmissionNumberSettings,
  initialApplications,
  initialStudents,
  type AdmissionApplication,
  type AdmissionNumberSetting,
  type AdmissionStatus,
  type ApplicantInformation,
  type ProgressionApprovalPolicy,
  type StudentDocument,
  type StudentHistoryEvent,
  type StudentRecord,
  type StudentStatus,
} from "./student-management-model";

export interface StudentAuditEvent {
  id: string;
  schoolId: string;
  recordId: string;
  action: string;
  actor: string;
  createdAt: string;
}

interface CreateStudentInput {
  schoolId: string;
  applicant: ApplicantInformation;
  admissionNumber?: string;
  status?: StudentStatus;
}

interface StudentManagementStoreValue {
  students: StudentRecord[];
  applications: AdmissionApplication[];
  admissionNumberSettings: AdmissionNumberSetting[];
  auditEvents: StudentAuditEvent[];
  progressionPolicies: Record<string, ProgressionApprovalPolicy>;
  updateProgressionPolicy: (
    schoolId: string,
    policy: ProgressionApprovalPolicy,
  ) => void;
  updateAdmissionNumberSetting: (
    schoolId: string,
    setting: Pick<AdmissionNumberSetting, "schoolCode" | "format">,
  ) => void;
  createApplication: (
    schoolId: string,
    applicant: ApplicantInformation,
    status: "draft" | "submitted",
  ) => AdmissionApplication;
  updateApplication: (
    schoolId: string,
    applicationId: string,
    updates: Partial<Pick<AdmissionApplication, "applicant" | "status">>,
  ) => void;
  reviewApplication: (
    schoolId: string,
    applicationId: string,
    status: Extract<
      AdmissionStatus,
      "under_review" | "approved" | "rejected" | "waitlisted"
    >,
    note?: string,
  ) => { ok: boolean; message?: string };
  cancelApplication: (schoolId: string, applicationId: string) => void;
  enrollApplication: (
    schoolId: string,
    applicationId: string,
  ) => StudentRecord | undefined;
  registerStudent: (input: CreateStudentInput) => StudentRecord;
  updateStudent: (
    schoolId: string,
    studentId: string,
    updates: Partial<
      Pick<
        StudentRecord,
        | "firstName"
        | "middleName"
        | "surname"
        | "dateOfBirth"
        | "gender"
        | "nationality"
        | "address"
        | "previousSchool"
        | "previousClass"
        | "guardians"
        | "documents"
        | "notes"
      >
    >,
    actor: string,
  ) => void;
  assignStudent: (
    schoolId: string,
    studentId: string,
    classId: string,
    academicYear: string,
    term: ApplicantInformation["admissionTerm"],
    actor: string,
  ) => void;
  promoteStudents: (
    schoolId: string,
    studentIds: string[],
    academicYear: string,
    term: ApplicantInformation["admissionTerm"],
    actor: string,
  ) => string | undefined;
  retainStudents: (
    schoolId: string,
    studentIds: string[],
    academicYear: string,
    term: ApplicantInformation["admissionTerm"],
    actor: string,
  ) => void;
  updateLifecycle: (
    schoolId: string,
    studentId: string,
    status: Extract<StudentStatus, "transferred" | "withdrawn" | "archived">,
    details: {
      date: string;
      reason: string;
      destination?: string;
      notes?: string;
    },
    actor: string,
  ) => void;
  importStudents: (
    inputs: CreateStudentInput[],
    actor: string,
  ) => { imported: StudentRecord[]; skipped: number };
}

const StudentManagementContext = createContext<
  StudentManagementStoreValue | undefined
>(undefined);

function todayISO() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Accra",
  });
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeHistoryEvent(
  type: StudentHistoryEvent["type"],
  title: string,
  detail: string,
  actor: string,
): StudentHistoryEvent {
  return {
    id: makeId("history"),
    type,
    title,
    detail,
    date: todayISO(),
    actor,
  };
}

function isApplicantComplete(applicant: ApplicantInformation) {
  const primaryGuardian = applicant.guardians.find((item) => item.isPrimary);
  return Boolean(
    applicant.firstName.trim() &&
    applicant.surname.trim() &&
    applicant.dateOfBirth &&
    applicant.gender &&
    applicant.address.trim() &&
    applicant.proposedClassId &&
    applicant.academicYear &&
    applicant.admissionTerm &&
    primaryGuardian?.fullName.trim() &&
    primaryGuardian.relationship.trim() &&
    primaryGuardian.phone.trim(),
  );
}

function makeStudentRecord(
  input: CreateStudentInput,
  admissionNumber: string,
  actor: string,
): StudentRecord {
  const { applicant } = input;
  const selectedClass = getClassById(applicant.proposedClassId);
  const status =
    input.status ?? (selectedClass ? "active" : "pending_placement");
  const classHistory = selectedClass
    ? [
        {
          id: makeId("class-history"),
          classId: selectedClass.id,
          className: selectedClass.name,
          academicYear: applicant.academicYear,
          term: applicant.admissionTerm,
          startedAt: todayISO(),
          changeType: "admission" as const,
        },
      ]
    : [];
  const history: StudentHistoryEvent[] = [
    makeHistoryEvent(
      "admission",
      "Admission recorded",
      selectedClass
        ? `Admitted to ${selectedClass.name} for ${applicant.academicYear}.`
        : `Admitted to ${applicant.academicYear}; awaiting class placement.`,
      actor,
    ),
  ];

  return {
    id: makeId("student"),
    schoolId: input.schoolId,
    admissionNumber,
    firstName: applicant.firstName.trim(),
    middleName: applicant.middleName.trim(),
    surname: applicant.surname.trim(),
    dateOfBirth: applicant.dateOfBirth,
    gender: applicant.gender || "Prefer not to say",
    nationality: applicant.nationality.trim() || "Ghanaian",
    address: applicant.address.trim(),
    previousSchool: applicant.previousSchool.trim(),
    previousClass: applicant.previousClass.trim(),
    admissionDate: todayISO(),
    admissionYear: applicant.academicYear,
    admissionTerm: applicant.admissionTerm,
    academicYear: applicant.academicYear,
    currentTerm: applicant.admissionTerm,
    level: selectedClass?.level ?? "Primary",
    classId: selectedClass?.id ?? "",
    className: selectedClass?.name ?? "Awaiting placement",
    status,
    guardians: applicant.guardians.map((guardian) => ({ ...guardian })),
    documents: applicant.documents.map((item) => ({ ...item })),
    classHistory,
    history,
    notes: "",
  };
}

function nextApplicationReference(
  schoolId: string,
  academicYear: string,
  applications: AdmissionApplication[],
) {
  const highest = applications
    .filter((application) => application.schoolId === schoolId)
    .reduce((max, application) => {
      const sequence = Number(application.reference.split("/").pop());
      return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
    }, 0);
  const year = academicYear.match(/\d{4}/)?.[0] ?? new Date().getFullYear();
  return `APP/${year}/${String(highest + 1).padStart(4, "0")}`;
}

export function StudentManagementProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [students, setStudents] = useState(initialStudents);
  const [applications, setApplications] = useState(initialApplications);
  const [admissionNumberSettings, setAdmissionNumberSettings] = useState(
    initialAdmissionNumberSettings,
  );
  const [auditEvents, setAuditEvents] = useState<StudentAuditEvent[]>([]);
  const [progressionPolicies, setProgressionPolicies] = useState<
    Record<string, ProgressionApprovalPolicy>
  >({
    "akwapim-ridge": "headteacher_review",
    "cape-coast-horizon": "headteacher_review",
  });
  const reservedNumbers = useRef<Record<string, Set<string>>>({});

  const addAuditEvent = useCallback(
    (schoolId: string, recordId: string, action: string, actor: string) => {
      setAuditEvents((current) => [
        {
          id: makeId("audit"),
          schoolId,
          recordId,
          action,
          actor,
          createdAt: todayISO(),
        },
        ...current,
      ]);
    },
    [],
  );

  const getNextAdmissionNumber = useCallback(
    (schoolId: string, year: string) => {
      const setting = admissionNumberSettings.find(
        (item) => item.schoolId === schoolId,
      );
      if (!setting)
        throw new Error(
          "Admission numbering is not configured for this school.",
        );
      const usedNumbers = [
        ...students
          .filter((student) => student.schoolId === schoolId)
          .map((student) => student.admissionNumber),
        ...Array.from(reservedNumbers.current[schoolId] ?? []),
      ];
      const number = createAdmissionNumber(setting, year, usedNumbers);
      const schoolReservations =
        reservedNumbers.current[schoolId] ?? new Set<string>();
      schoolReservations.add(number);
      reservedNumbers.current[schoolId] = schoolReservations;
      return number;
    },
    [admissionNumberSettings, students],
  );

  const updateAdmissionNumberSetting = useCallback(
    (
      schoolId: string,
      setting: Pick<AdmissionNumberSetting, "schoolCode" | "format">,
    ) => {
      setAdmissionNumberSettings((current) =>
        current.map((item) =>
          item.schoolId === schoolId
            ? {
                ...item,
                schoolCode: setting.schoolCode.trim().toUpperCase(),
                format: setting.format.trim(),
              }
            : item,
        ),
      );
      addAuditEvent(
        schoolId,
        "admission-number-settings",
        "Updated admission number format",
        "School administrator",
      );
    },
    [addAuditEvent],
  );

  const updateProgressionPolicy = useCallback(
    (schoolId: string, policy: ProgressionApprovalPolicy) => {
      setProgressionPolicies((current) => ({ ...current, [schoolId]: policy }));
      addAuditEvent(
        schoolId,
        "progression-settings",
        "Updated student progression approval policy",
        "School administrator",
      );
    },
    [addAuditEvent],
  );

  const createApplication = useCallback(
    (
      schoolId: string,
      applicant: ApplicantInformation,
      status: "draft" | "submitted",
    ) => {
      const createdAt = todayISO();
      const application: AdmissionApplication = {
        id: makeId("application"),
        schoolId,
        reference: nextApplicationReference(
          schoolId,
          applicant.academicYear,
          applications,
        ),
        applicant: {
          ...applicant,
          guardians: applicant.guardians.map((guardian) => ({ ...guardian })),
          documents: applicant.documents.map((document) => ({ ...document })),
        },
        status,
        administrativeNotes: [],
        createdAt,
        updatedAt: createdAt,
      };
      setApplications((current) => [application, ...current]);
      addAuditEvent(
        schoolId,
        application.id,
        status === "draft"
          ? "Saved admission draft"
          : "Submitted admission application",
        "School administrator",
      );
      return application;
    },
    [addAuditEvent, applications],
  );

  const updateApplication = useCallback(
    (
      schoolId: string,
      applicationId: string,
      updates: Partial<Pick<AdmissionApplication, "applicant" | "status">>,
    ) => {
      setApplications((current) =>
        current.map((application) =>
          application.schoolId === schoolId && application.id === applicationId
            ? {
                ...application,
                ...updates,
                updatedAt: todayISO(),
              }
            : application,
        ),
      );
    },
    [],
  );

  const reviewApplication = useCallback(
    (
      schoolId: string,
      applicationId: string,
      status: Extract<
        AdmissionStatus,
        "under_review" | "approved" | "rejected" | "waitlisted"
      >,
      note = "",
    ) => {
      const application = applications.find(
        (item) => item.schoolId === schoolId && item.id === applicationId,
      );
      if (!application) return { ok: false, message: "Application not found." };
      if (
        application.status === "enrolled" ||
        application.status === "cancelled"
      ) {
        return {
          ok: false,
          message: "This application can no longer be reviewed.",
        };
      }
      if (
        status === "approved" &&
        !isApplicantComplete(application.applicant)
      ) {
        return {
          ok: false,
          message:
            "Complete the required student, class, academic period, and primary guardian details before approval.",
        };
      }
      if (status === "rejected" && !note.trim()) {
        return {
          ok: false,
          message: "Enter a reason before rejecting this application.",
        };
      }
      setApplications((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === applicationId
            ? {
                ...item,
                status,
                rejectionReason:
                  status === "rejected" ? note.trim() : undefined,
                administrativeNotes: note.trim()
                  ? [...item.administrativeNotes, note.trim()]
                  : item.administrativeNotes,
                updatedAt: todayISO(),
              }
            : item,
        ),
      );
      addAuditEvent(
        application.schoolId,
        application.id,
        `Application status changed to ${status.replaceAll("_", " ")}`,
        "School administrator",
      );
      return { ok: true };
    },
    [addAuditEvent, applications],
  );

  const cancelApplication = useCallback(
    (schoolId: string, applicationId: string) => {
      const application = applications.find(
        (item) => item.schoolId === schoolId && item.id === applicationId,
      );
      if (!application || application.status === "enrolled") return;
      setApplications((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === applicationId
            ? { ...item, status: "cancelled", updatedAt: todayISO() }
            : item,
        ),
      );
      addAuditEvent(
        application.schoolId,
        application.id,
        "Cancelled admission application",
        "School administrator",
      );
    },
    [addAuditEvent, applications],
  );

  const registerStudent = useCallback(
    (input: CreateStudentInput) => {
      const selectedClass = getClassById(input.applicant.proposedClassId);
      if (selectedClass) {
        const classPopulation = students.filter(
          (student) =>
            student.schoolId === input.schoolId &&
            student.classId === selectedClass.id &&
            student.status === "active",
        ).length;
        if (classPopulation >= selectedClass.capacity) {
          throw new Error(
            `${selectedClass.name} is at capacity (${selectedClass.capacity}). Choose another class or leave placement pending.`,
          );
        }
      }
      const providedNumber = input.admissionNumber?.trim();
      const duplicate =
        students.some(
          (student) =>
            student.schoolId === input.schoolId &&
            student.admissionNumber.toLocaleLowerCase() ===
              providedNumber?.toLocaleLowerCase(),
        ) ||
        (providedNumber !== undefined &&
          Array.from(reservedNumbers.current[input.schoolId] ?? []).some(
            (number) =>
              number.toLocaleLowerCase() === providedNumber.toLocaleLowerCase(),
          ));
      if (duplicate) {
        throw new Error(
          "That admission number is already in use at this school.",
        );
      }
      const admissionNumber =
        providedNumber ||
        getNextAdmissionNumber(input.schoolId, input.applicant.academicYear);
      const record = makeStudentRecord(
        input,
        admissionNumber,
        "School administrator",
      );
      const schoolReservations =
        reservedNumbers.current[input.schoolId] ?? new Set<string>();
      schoolReservations.add(admissionNumber);
      reservedNumbers.current[input.schoolId] = schoolReservations;
      setStudents((current) => [record, ...current]);
      addAuditEvent(
        input.schoolId,
        record.id,
        "Registered student",
        "School administrator",
      );
      return record;
    },
    [addAuditEvent, getNextAdmissionNumber, students],
  );

  const enrollApplication = useCallback(
    (schoolId: string, applicationId: string) => {
      const application = applications.find(
        (item) => item.schoolId === schoolId && item.id === applicationId,
      );
      if (
        !application ||
        application.status !== "approved" ||
        !isApplicantComplete(application.applicant)
      ) {
        return undefined;
      }
      const record = registerStudent({
        schoolId: application.schoolId,
        applicant: application.applicant,
      });
      setApplications((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === applicationId
            ? { ...item, status: "enrolled", updatedAt: todayISO() }
            : item,
        ),
      );
      addAuditEvent(
        application.schoolId,
        application.id,
        `Converted ${application.reference} to ${record.admissionNumber}`,
        "School administrator",
      );
      return record;
    },
    [addAuditEvent, applications, registerStudent],
  );

  const updateStudent = useCallback(
    (
      schoolId: string,
      studentId: string,
      updates: Partial<
        Pick<
          StudentRecord,
          | "firstName"
          | "middleName"
          | "surname"
          | "dateOfBirth"
          | "gender"
          | "nationality"
          | "address"
          | "previousSchool"
          | "previousClass"
          | "guardians"
          | "documents"
          | "notes"
        >
      >,
      actor: string,
    ) => {
      const student = students.find(
        (item) => item.schoolId === schoolId && item.id === studentId,
      );
      if (!student) return;
      setStudents((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === studentId
            ? {
                ...item,
                ...updates,
                history: [
                  makeHistoryEvent(
                    "record_update",
                    "Student record updated",
                    "Personal or guardian details were reviewed.",
                    actor,
                  ),
                  ...item.history,
                ],
              }
            : item,
        ),
      );
      addAuditEvent(
        student.schoolId,
        student.id,
        "Updated student record",
        actor,
      );
    },
    [addAuditEvent, students],
  );

  const assignStudent = useCallback(
    (
      schoolId: string,
      studentId: string,
      classId: string,
      academicYear: string,
      term: ApplicantInformation["admissionTerm"],
      actor: string,
    ) => {
      const selectedClass = getClassById(classId);
      const student = students.find(
        (item) => item.schoolId === schoolId && item.id === studentId,
      );
      if (!selectedClass || !student) return;
      if (student.classId !== selectedClass.id) {
        const population = students.filter(
          (item) =>
            item.schoolId === student.schoolId &&
            item.classId === selectedClass.id &&
            item.status === "active",
        ).length;
        if (population >= selectedClass.capacity) {
          throw new Error(
            `${selectedClass.name} is at capacity (${selectedClass.capacity}).`,
          );
        }
      }
      setStudents((current) =>
        current.map((item) => {
          if (item.schoolId !== schoolId || item.id !== studentId) return item;
          const history = item.classHistory.map((entry) =>
            entry.classId === item.classId && !entry.endedAt
              ? { ...entry, endedAt: todayISO() }
              : entry,
          );
          const placement: StudentRecord["classHistory"][number] = {
            id: makeId("class-history"),
            classId: selectedClass.id,
            className: selectedClass.name,
            academicYear,
            term,
            startedAt: todayISO(),
            changeType:
              item.status === "pending_placement" ? "placement" : "transfer",
          };
          return {
            ...item,
            classId: selectedClass.id,
            className: selectedClass.name,
            level: selectedClass.level,
            status:
              item.status === "pending_placement" ? "active" : item.status,
            academicYear,
            currentTerm: term,
            classHistory: [...history, placement],
            history: [
              makeHistoryEvent(
                item.status === "pending_placement"
                  ? "placement"
                  : "class_change",
                item.status === "pending_placement"
                  ? "Class placement completed"
                  : "Class changed",
                `Placed in ${selectedClass.name} for ${term}, ${academicYear}.`,
                actor,
              ),
              ...item.history,
            ],
          };
        }),
      );
      addAuditEvent(
        student.schoolId,
        student.id,
        `Placed in ${selectedClass.name}`,
        actor,
      );
    },
    [addAuditEvent, students],
  );

  const promoteStudents = useCallback(
    (
      schoolId: string,
      studentIds: string[],
      academicYear: string,
      term: ApplicantInformation["admissionTerm"],
      actor: string,
    ) => {
      const selectedIds = new Set(studentIds);
      const selectedStudents = students.filter(
        (student) =>
          student.schoolId === schoolId &&
          selectedIds.has(student.id) &&
          student.status === "active" &&
          student.classId,
      );
      const projectedChanges = new Map<string, number>();
      for (const student of selectedStudents) {
        const target = getNextClass(student.classId);
        if (target) {
          const targetKey = `${student.schoolId}|${target.id}`;
          projectedChanges.set(
            targetKey,
            (projectedChanges.get(targetKey) ?? 0) + 1,
          );
        }
        const currentKey = `${student.schoolId}|${student.classId}`;
        projectedChanges.set(
          currentKey,
          (projectedChanges.get(currentKey) ?? 0) - 1,
        );
      }
      for (const [key, delta] of projectedChanges) {
        const separator = key.indexOf("|");
        const schoolId = key.slice(0, separator);
        const classId = key.slice(separator + 1);
        if (!classId) continue;
        const target = getClassById(classId);
        const population = students.filter(
          (student) =>
            student.schoolId === schoolId &&
            student.classId === classId &&
            student.status === "active",
        ).length;
        if (target && population + delta > target.capacity) {
          return `${target.name} would exceed its capacity of ${target.capacity}. Adjust the promotion selection before confirming.`;
        }
      }
      setStudents((current) =>
        current.map((student) => {
          if (
            student.schoolId !== schoolId ||
            !selectedIds.has(student.id) ||
            student.status !== "active" ||
            !student.classId
          ) {
            return student;
          }
          const currentClass = getClassById(student.classId);
          if (!currentClass) return student;
          const nextClass = getNextClass(student.classId);
          const history = student.classHistory.map((entry) =>
            entry.classId === student.classId && !entry.endedAt
              ? { ...entry, endedAt: todayISO() }
              : entry,
          );

          if (!nextClass) {
            return {
              ...student,
              status: "completed",
              academicYear,
              currentTerm: term,
              classHistory: history,
              history: [
                makeHistoryEvent(
                  "completion",
                  "Basic school completed",
                  "Completed JHS 3; no automatic placement into another school.",
                  actor,
                ),
                ...student.history,
              ],
            };
          }

          return {
            ...student,
            classId: nextClass.id,
            className: nextClass.name,
            level: nextClass.level,
            academicYear,
            currentTerm: term,
            classHistory: [
              ...history,
              {
                id: makeId("class-history"),
                classId: nextClass.id,
                className: nextClass.name,
                academicYear,
                term,
                startedAt: todayISO(),
                changeType: "promotion",
              },
            ],
            history: [
              makeHistoryEvent(
                "promotion",
                "Promoted to next class",
                `Moved from ${currentClass.name} to ${nextClass.name} for ${academicYear}.`,
                actor,
              ),
              ...student.history,
            ],
          };
        }),
      );
      studentIds.forEach((studentId) => {
        const student = students.find(
          (item) => item.schoolId === schoolId && item.id === studentId,
        );
        if (student) {
          addAuditEvent(
            student.schoolId,
            student.id,
            "Processed class progression",
            actor,
          );
        }
      });
      return undefined;
    },
    [addAuditEvent, students],
  );

  const retainStudents = useCallback(
    (
      schoolId: string,
      studentIds: string[],
      academicYear: string,
      term: ApplicantInformation["admissionTerm"],
      actor: string,
    ) => {
      const selectedIds = new Set(studentIds);
      setStudents((current) =>
        current.map((student) => {
          if (
            student.schoolId !== schoolId ||
            !selectedIds.has(student.id) ||
            student.status !== "active" ||
            !student.classId
          ) {
            return student;
          }
          return {
            ...student,
            academicYear,
            currentTerm: term,
            classHistory: [
              ...student.classHistory.map((entry) =>
                entry.classId === student.classId && !entry.endedAt
                  ? { ...entry, endedAt: todayISO() }
                  : entry,
              ),
              {
                id: makeId("class-history"),
                classId: student.classId,
                className: student.className,
                academicYear,
                term,
                startedAt: todayISO(),
                changeType: "retention",
              },
            ],
            history: [
              makeHistoryEvent(
                "class_change",
                "Retained in current class",
                `Continues in ${student.className} for ${academicYear}.`,
                actor,
              ),
              ...student.history,
            ],
          };
        }),
      );
      studentIds.forEach((studentId) => {
        const student = students.find(
          (item) => item.schoolId === schoolId && item.id === studentId,
        );
        if (student) {
          addAuditEvent(
            student.schoolId,
            student.id,
            "Recorded class retention",
            actor,
          );
        }
      });
    },
    [addAuditEvent, students],
  );

  const updateLifecycle = useCallback(
    (
      schoolId: string,
      studentId: string,
      status: Extract<StudentStatus, "transferred" | "withdrawn" | "archived">,
      details: {
        date: string;
        reason: string;
        destination?: string;
        notes?: string;
      },
      actor: string,
    ) => {
      const student = students.find(
        (item) => item.schoolId === schoolId && item.id === studentId,
      );
      if (!student) return;
      const eventType =
        status === "transferred"
          ? "transfer"
          : status === "withdrawn"
            ? "withdrawal"
            : "archive";
      const title =
        status === "transferred"
          ? "Student transfer recorded"
          : status === "withdrawn"
            ? "Student withdrawal recorded"
            : "Student record archived";
      setStudents((current) =>
        current.map((item) =>
          item.schoolId === schoolId && item.id === studentId
            ? {
                ...item,
                status,
                transferDestination:
                  status === "transferred" ? details.destination : undefined,
                transferReason:
                  status === "transferred" ? details.reason : undefined,
                withdrawalReason:
                  status === "withdrawn" ? details.reason : undefined,
                withdrawalDate:
                  status === "withdrawn" ? details.date : undefined,
                notes: details.notes?.trim() || item.notes,
                classHistory: item.classHistory.map((entry) =>
                  entry.classId === item.classId && !entry.endedAt
                    ? { ...entry, endedAt: details.date }
                    : entry,
                ),
                history: [
                  {
                    id: makeId("history"),
                    type: eventType,
                    title,
                    detail:
                      status === "transferred"
                        ? `${details.reason}${details.destination ? ` · Destination: ${details.destination}` : ""}`
                        : status === "withdrawn"
                          ? `${details.reason} · Effective ${details.date}.`
                          : `Archived for historical reference · ${details.reason}.`,
                    date: details.date,
                    actor,
                  },
                  ...item.history,
                ],
              }
            : item,
        ),
      );
      addAuditEvent(student.schoolId, student.id, title, actor);
    },
    [addAuditEvent, students],
  );

  const importStudents = useCallback(
    (inputs: CreateStudentInput[], actor: string) => {
      const imported: StudentRecord[] = [];
      let skipped = 0;
      const stagedNumbers: string[] = [];
      const seenKeys = new Set<string>();
      const stagedClassCounts = new Map<string, number>();

      for (const input of inputs) {
        const applicant = input.applicant;
        const key = [
          input.schoolId,
          applicant.firstName.trim().toLocaleLowerCase(),
          applicant.surname.trim().toLocaleLowerCase(),
          applicant.dateOfBirth,
        ].join("|");
        const existingStudent = students.some(
          (student) =>
            student.schoolId === input.schoolId &&
            (student.admissionNumber.toLocaleLowerCase() ===
              input.admissionNumber?.trim().toLocaleLowerCase() ||
              `${student.schoolId}|${student.firstName.toLocaleLowerCase()}|${student.surname.toLocaleLowerCase()}|${student.dateOfBirth}` ===
                key),
        );
        if (!applicant.firstName.trim() || !applicant.surname.trim()) {
          skipped += 1;
          continue;
        }
        if (existingStudent || seenKeys.has(key)) {
          skipped += 1;
          continue;
        }
        seenKeys.add(key);
        const providedNumber = input.admissionNumber?.trim();
        const admissionNumber =
          providedNumber ||
          createAdmissionNumber(
            admissionNumberSettings.find(
              (setting) => setting.schoolId === input.schoolId,
            ) ?? {
              schoolId: input.schoolId,
              schoolCode: "SCH",
              format: "{school}/{year}/{sequence:0000}",
            },
            applicant.academicYear,
            [
              ...students
                .filter((student) => student.schoolId === input.schoolId)
                .map((student) => student.admissionNumber),
              ...stagedNumbers,
            ],
          );
        const numberInUse =
          students.some(
            (student) =>
              student.schoolId === input.schoolId &&
              student.admissionNumber.toLocaleLowerCase() ===
                admissionNumber.toLocaleLowerCase(),
          ) ||
          stagedNumbers.some(
            (number) =>
              number.toLocaleLowerCase() ===
              admissionNumber.toLocaleLowerCase(),
          ) ||
          Array.from(reservedNumbers.current[input.schoolId] ?? []).some(
            (number) =>
              number.toLocaleLowerCase() ===
              admissionNumber.toLocaleLowerCase(),
          );
        if (numberInUse) {
          skipped += 1;
          continue;
        }
        const selectedClass = getClassById(applicant.proposedClassId);
        if (selectedClass) {
          const classKey = `${input.schoolId}|${selectedClass.id}`;
          const currentPopulation = students.filter(
            (student) =>
              student.schoolId === input.schoolId &&
              student.classId === selectedClass.id &&
              student.status === "active",
          ).length;
          const stagedPopulation = stagedClassCounts.get(classKey) ?? 0;
          if (currentPopulation + stagedPopulation >= selectedClass.capacity) {
            skipped += 1;
            continue;
          }
          stagedClassCounts.set(classKey, stagedPopulation + 1);
        }
        stagedNumbers.push(admissionNumber);
        imported.push(makeStudentRecord(input, admissionNumber, actor));
      }

      setStudents((current) => [...imported, ...current]);
      for (const student of imported) {
        const schoolReservations =
          reservedNumbers.current[student.schoolId] ?? new Set<string>();
        schoolReservations.add(student.admissionNumber);
        reservedNumbers.current[student.schoolId] = schoolReservations;
      }
      imported.forEach((student) =>
        addAuditEvent(
          student.schoolId,
          student.id,
          "Imported student record",
          actor,
        ),
      );
      return { imported, skipped };
    },
    [addAuditEvent, admissionNumberSettings, students],
  );

  const value = useMemo<StudentManagementStoreValue>(
    () => ({
      students,
      applications,
      admissionNumberSettings,
      auditEvents,
      progressionPolicies,
      updateProgressionPolicy,
      updateAdmissionNumberSetting,
      createApplication,
      updateApplication,
      reviewApplication,
      cancelApplication,
      enrollApplication,
      registerStudent,
      updateStudent,
      assignStudent,
      promoteStudents,
      retainStudents,
      updateLifecycle,
      importStudents,
    }),
    [
      students,
      applications,
      admissionNumberSettings,
      auditEvents,
      progressionPolicies,
      updateProgressionPolicy,
      updateAdmissionNumberSetting,
      createApplication,
      updateApplication,
      reviewApplication,
      cancelApplication,
      enrollApplication,
      registerStudent,
      updateStudent,
      assignStudent,
      promoteStudents,
      retainStudents,
      updateLifecycle,
      importStudents,
    ],
  );

  return (
    <StudentManagementContext.Provider value={value}>
      {children}
    </StudentManagementContext.Provider>
  );
}

export function useStudentManagement() {
  const value = useContext(StudentManagementContext);
  if (!value) {
    throw new Error(
      "useStudentManagement must be used within StudentManagementProvider.",
    );
  }
  return value;
}

export function createDocument(
  name: string,
  category: StudentDocument["category"],
): StudentDocument {
  return {
    id: makeId("document"),
    name,
    category,
    uploadedAt: todayISO(),
    status: "Pending review",
  };
}

export function getApplicantCompleteness(applicant: ApplicantInformation) {
  return isApplicantComplete(applicant);
}

export function getApplicantName(applicant: ApplicantInformation) {
  return getStudentFullName(applicant);
}
