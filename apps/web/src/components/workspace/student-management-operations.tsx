"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  FileUp,
  GraduationCap,
  History,
  Info,
  Settings2,
  ShieldAlert,
  UserRoundX,
  Users,
  Wallet,
} from "lucide-react";
import { BarList, DashboardPanel } from "./dashboard-widgets";
import {
  BASIC_SCHOOL_CLASSES,
  CURRENT_ACADEMIC_YEAR,
  CURRENT_ADMISSION_TERM,
  DEFAULT_ADMISSION_NUMBER_FORMAT,
  createAdmissionNumber,
  formatDate,
  getClassById,
  getNextClass,
  getStudentFullName,
  type AdmissionTerm,
  type ApplicantInformation,
  type Gender,
  type StudentManagementSection,
  type StudentRecord,
  type StudentStatus,
} from "./student-management-model";
import {
  getImportClassId,
  readStudentImportFile,
  downloadImportTemplate,
  exportStudentsCsv,
  exportStudentsXlsx,
  type RawImportRow,
} from "./student-management-io";
import { useStudentManagement } from "./student-management-store";
import {
  FeedbackMessage,
  StudentButton,
  StudentDataTable,
  StudentEmptyState,
  StudentField,
  StudentMetric,
  StudentModal,
  StudentPageHeading,
  StudentStatusBadge,
  canManageStudents,
} from "./student-management-ui";

export function StudentManagementOperations({
  section,
  schoolId,
  role,
}: {
  section: Exclude<
    StudentManagementSection,
    "overview" | "admissions" | "directory" | "registration"
  >;
  schoolId: string;
  role: "school_owner" | "school_administrator" | "headteacher";
}) {
  const canManage = canManageStudents(role);
  switch (section) {
    case "placement":
      return <ClassPlacement canManage={canManage} schoolId={schoolId} />;
    case "progression":
      return <StudentProgression role={role} schoolId={schoolId} />;
    case "lifecycle":
      return <StudentLifecycle canManage={canManage} schoolId={schoolId} />;
    case "imports":
      return <StudentImportExport canManage={canManage} schoolId={schoolId} />;
    case "reports":
      return <StudentReports schoolId={schoolId} />;
    case "settings":
      return (
        <StudentRecordSettings canManage={canManage} schoolId={schoolId} />
      );
    default:
      return null;
  }
}

function ClassPlacement({
  schoolId,
  canManage,
}: {
  schoolId: string;
  canManage: boolean;
}) {
  const { students, assignStudent } = useStudentManagement();
  const [selectedClassId, setSelectedClassId] = useState(
    BASIC_SCHOOL_CLASSES[0]?.id ?? "",
  );
  const [placementSelections, setPlacementSelections] = useState<
    Record<string, string>
  >({});
  const [message, setMessage] = useState("");
  const schoolStudents = students.filter(
    (student) => student.schoolId === schoolId,
  );
  const selectedClass = BASIC_SCHOOL_CLASSES.find(
    (item) => item.id === selectedClassId,
  );
  const classStudents = schoolStudents.filter(
    (student) =>
      student.classId === selectedClassId && student.status === "active",
  );
  const unassigned = schoolStudents.filter(
    (student) => student.status === "pending_placement",
  );
  const classCounts = BASIC_SCHOOL_CLASSES.map((schoolClass) => {
    const count = schoolStudents.filter(
      (student) =>
        student.classId === schoolClass.id && student.status === "active",
    ).length;
    return { schoolClass, count };
  });

  function applyPlacement(student: StudentRecord, classId: string) {
    const target = BASIC_SCHOOL_CLASSES.find((item) => item.id === classId);
    if (!target) {
      setMessage("Select a valid class and stream.");
      return;
    }
    const currentCount = schoolStudents.filter(
      (item) =>
        item.classId === classId &&
        item.status === "active" &&
        item.id !== student.id,
    ).length;
    if (currentCount >= target.capacity) {
      setMessage(`${target.name} is at capacity (${target.capacity}).`);
      return;
    }
    try {
      assignStudent(
        schoolId,
        student.id,
        classId,
        CURRENT_ACADEMIC_YEAR,
        CURRENT_ADMISSION_TERM,
        "Esi Boateng · School administrator",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The learner could not be placed.",
      );
      return;
    }
    setMessage(`${getStudentFullName(student)} placed in ${target.name}.`);
  }

  function placeAllUnassigned() {
    const selections = unassigned.map((student) => ({
      student,
      classId: placementSelections[student.id] ?? "",
    }));
    if (selections.some((item) => !item.classId)) {
      setMessage("Choose a class for every learner before placing this group.");
      return;
    }
    const additions = new Map<string, number>();
    for (const item of selections) {
      additions.set(item.classId, (additions.get(item.classId) ?? 0) + 1);
    }
    for (const [classId, count] of additions) {
      const target = BASIC_SCHOOL_CLASSES.find((item) => item.id === classId);
      const currentCount = schoolStudents.filter(
        (student) => student.classId === classId && student.status === "active",
      ).length;
      if (!target || currentCount + count > target.capacity) {
        setMessage(
          `${target?.name ?? "Selected class"} does not have enough places for this group.`,
        );
        return;
      }
    }
    try {
      selections.forEach(({ student, classId }) =>
        assignStudent(
          schoolId,
          student.id,
          classId,
          CURRENT_ACADEMIC_YEAR,
          CURRENT_ADMISSION_TERM,
          "Esi Boateng · School administrator",
        ),
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The selected learners could not be placed.",
      );
      return;
    }
    setMessage(
      `${selections.length} learners placed in their selected classes.`,
    );
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Review class populations and place learners in a Ghana basic education class and stream."
        title="Class placement"
        action={
          canManage && unassigned.length > 0 ? (
            <StudentButton onClick={placeAllUnassigned} type="button">
              Place all unassigned
            </StudentButton>
          ) : undefined
        }
      />
      <div className="student-placement-summary">
        <StudentMetric
          detail="In this school workspace"
          icon={GraduationCap}
          label="Active learners"
          value={
            schoolStudents.filter((student) => student.status === "active")
              .length
          }
        />
        <StudentMetric
          detail="Need class and stream"
          icon={ShieldAlert}
          label="Unassigned"
          tone="sand"
          value={unassigned.length}
        />
        <StudentMetric
          detail="KG · Primary · JHS"
          icon={Users}
          label="Classes configured"
          value={BASIC_SCHOOL_CLASSES.length}
        />
      </div>
      {message && <FeedbackMessage>{message}</FeedbackMessage>}

      <div className="student-placement-layout">
        <section className="student-table-card">
          <div className="student-table-toolbar">
            <div>
              <h3>Class capacity</h3>
              <p>
                Stream capacities are illustrative and configurable by school.
              </p>
            </div>
            <select
              aria-label="Select class to review"
              onChange={(event) => setSelectedClassId(event.target.value)}
              value={selectedClassId}
            >
              {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {schoolClass.name}
                </option>
              ))}
            </select>
          </div>
          <div className="student-class-capacity-grid">
            {classCounts.map(({ schoolClass, count }) => (
              <button
                aria-pressed={selectedClassId === schoolClass.id}
                className={`student-class-capacity-card${selectedClassId === schoolClass.id ? " is-selected" : ""}`}
                key={schoolClass.id}
                onClick={() => setSelectedClassId(schoolClass.id)}
                type="button"
              >
                <span>{schoolClass.level}</span>
                <strong>{schoolClass.name}</strong>
                <small>
                  {count} / {schoolClass.capacity} learners
                </small>
                <span className="student-capacity-track">
                  <i
                    style={{
                      width: `${Math.min((count / schoolClass.capacity) * 100, 100)}%`,
                    }}
                  />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="student-table-card">
          <div className="student-table-toolbar">
            <div>
              <h3>{selectedClass?.name ?? "Selected class"}</h3>
              <p>
                {classStudents.length} learners · capacity{" "}
                {selectedClass?.capacity ?? 0}
              </p>
            </div>
          </div>
          {classStudents.length ? (
            <div className="student-placement-roster">
              {classStudents.map((student) => (
                <div className="student-placement-row" key={student.id}>
                  <span className="student-recent-initials">
                    {student.firstName[0]}
                    {student.surname[0]}
                  </span>
                  <span>
                    <strong>{getStudentFullName(student)}</strong>
                    <small>{student.admissionNumber}</small>
                  </span>
                  {canManage && (
                    <label>
                      <span className="sr-only">
                        Change class for {getStudentFullName(student)}
                      </span>
                      <select
                        onChange={(event) => {
                          if (event.target.value)
                            applyPlacement(student, event.target.value);
                        }}
                        value={student.classId}
                      >
                        {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                          <option key={schoolClass.id} value={schoolClass.id}>
                            {schoolClass.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {!canManage && (
                    <span className="student-readonly-label">View only</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <StudentEmptyState
              description="No active students are currently assigned to this class."
              title="Class is unfilled"
            />
          )}
        </section>
      </div>

      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Awaiting placement</h3>
            <p>
              Assign a class, stream, academic year and term to each learner.
            </p>
          </div>
        </div>
        {unassigned.length ? (
          <div className="student-unassigned-list">
            {unassigned.map((student) => (
              <div className="student-unassigned-row" key={student.id}>
                <div>
                  <strong>{getStudentFullName(student)}</strong>
                  <small>
                    {student.admissionNumber} · {student.admissionYear}
                  </small>
                </div>
                {canManage ? (
                  <>
                    <select
                      aria-label={`Select class for ${getStudentFullName(student)}`}
                      onChange={(event) =>
                        setPlacementSelections((current) => ({
                          ...current,
                          [student.id]: event.target.value,
                        }))
                      }
                      value={placementSelections[student.id] ?? ""}
                    >
                      <option value="">Select class</option>
                      {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                        <option key={schoolClass.id} value={schoolClass.id}>
                          {schoolClass.name}
                        </option>
                      ))}
                    </select>
                    <StudentButton
                      disabled={!placementSelections[student.id]}
                      onClick={() =>
                        applyPlacement(
                          student,
                          placementSelections[student.id] ?? "",
                        )
                      }
                      type="button"
                      variant="secondary"
                    >
                      Assign
                    </StudentButton>
                  </>
                ) : (
                  <span className="student-readonly-label">View only</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <StudentEmptyState
            description="New students without a class will appear here."
            title="All students are placed"
          />
        )}
      </section>
    </div>
  );
}

function StudentProgression({
  schoolId,
  role,
}: {
  schoolId: string;
  role: "school_owner" | "school_administrator" | "headteacher";
}) {
  const { students, promoteStudents, retainStudents, progressionPolicies } =
    useStudentManagement();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState("");
  const [academicYear, setAcademicYear] = useState("2027/28");
  const [term, setTerm] = useState<AdmissionTerm>("Term 1");
  const eligible = students.filter(
    (student) =>
      student.schoolId === schoolId &&
      student.status === "active" &&
      student.classId,
  );
  const policy = progressionPolicies[schoolId] ?? "headteacher_review";
  const canProgress =
    policy === "headteacher_review"
      ? role === "headteacher"
      : role === "school_owner" || role === "school_administrator";
  const chosen = eligible.filter((student) => selectedIds.includes(student.id));

  function toggle(studentId: string) {
    setSelectedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    );
  }

  function confirmPromotion() {
    const chosenIds = chosen.map((student) => student.id);
    if (!chosenIds.length) {
      setMessage("Select at least one eligible student.");
      return;
    }
    const actionResult = promoteStudents(
      schoolId,
      chosenIds,
      academicYear,
      term,
      "Esi Boateng · School administrator",
    );
    if (actionResult) {
      setMessage(actionResult);
      return;
    }
    setMessage(
      `${chosenIds.length} students progressed. JHS 3 learners were marked as completed.`,
    );
    setSelectedIds([]);
    setShowPreview(false);
  }

  function confirmRetention() {
    const chosenIds = chosen.map((student) => student.id);
    if (!chosenIds.length) return;
    retainStudents(
      schoolId,
      chosenIds,
      academicYear,
      term,
      "Esi Boateng · School administrator",
    );
    setMessage(`${chosenIds.length} students retained in their current class.`);
    setSelectedIds([]);
    setShowPreview(false);
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Preview each learner's next class before recording promotion, retention, or JHS completion."
        title="Progression and promotion"
        action={
          canProgress ? (
            <StudentButton
              disabled={!selectedIds.length}
              onClick={() => setShowPreview(true)}
              type="button"
            >
              Preview {selectedIds.length || ""} selected
            </StudentButton>
          ) : undefined
        }
      />
      {message && (
        <FeedbackMessage
          tone={
            message.includes("progressed") || message.includes("retained")
              ? "success"
              : "error"
          }
        >
          {message}
        </FeedbackMessage>
      )}
      <div className="student-inline-metrics">
        <div className="student-inline-metric">
          <span>Eligible for review</span>
          <strong>{eligible.length}</strong>
        </div>
        <div className="student-inline-metric">
          <span>Selected</span>
          <strong>{selectedIds.length}</strong>
        </div>
        <div className="student-inline-metric">
          <span>JHS 3 completion candidates</span>
          <strong>
            {
              eligible.filter(
                (student) => getClassById(student.classId)?.grade === "JHS 3",
              ).length
            }
          </strong>
        </div>
      </div>
      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Student progression review</h3>
            <p>No class history is overwritten; each transition is recorded.</p>
          </div>
          <span className="student-period-pill">
            Next academic year · {academicYear}
          </span>
        </div>
        {eligible.length ? (
          <StudentDataTable>
            <thead>
              <tr>
                {canProgress && (
                  <th>
                    <span className="sr-only">Select</span>
                  </th>
                )}
                <th>Student</th>
                <th>Current class</th>
                <th>Proposed outcome</th>
                <th>Current status</th>
              </tr>
            </thead>
            <tbody>
              {eligible.map((student) => {
                const nextClass = getNextClass(student.classId);
                return (
                  <tr key={student.id}>
                    {canProgress && (
                      <td>
                        <input
                          aria-label={`Select ${getStudentFullName(student)} for progression`}
                          checked={selectedIds.includes(student.id)}
                          onChange={() => toggle(student.id)}
                          type="checkbox"
                        />
                      </td>
                    )}
                    <td>
                      <strong>{getStudentFullName(student)}</strong>
                      <small>{student.admissionNumber}</small>
                    </td>
                    <td>{student.className}</td>
                    <td>
                      {nextClass ? (
                        <span className="student-proposed-class">
                          {nextClass.name}
                          <small>{nextClass.level}</small>
                        </span>
                      ) : (
                        <span className="student-completion-badge">
                          <CheckCircle2 aria-hidden="true" size={14} /> Complete
                          JHS 3
                        </span>
                      )}
                    </td>
                    <td>
                      <StudentStatusBadge status={student.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </StudentDataTable>
        ) : (
          <StudentEmptyState
            description="Enrolled students with a current class will appear here."
            title="No progression candidates"
          />
        )}
      </section>
      {!canProgress && (
        <p className="student-inline-hint">
          Your role can view progression candidates but cannot process
          promotions.
        </p>
      )}

      {showPreview && (
        <StudentModal
          description="Review the proposed class transition. JHS 3 students complete basic school; they are not promoted to another basic class."
          onClose={() => setShowPreview(false)}
          size="wide"
          title="Promotion preview"
        >
          <div className="student-form-grid">
            <StudentField label="Academic year" name="promotion-year">
              <select
                onChange={(event) => setAcademicYear(event.target.value)}
                value={academicYear}
              >
                <option value="2027/28">2027/28</option>
                <option value="2028/29">2028/29</option>
              </select>
            </StudentField>
            <StudentField label="Entry term" name="promotion-term">
              <select
                onChange={(event) =>
                  setTerm(event.target.value as AdmissionTerm)
                }
                value={term}
              >
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </StudentField>
          </div>
          <div className="student-promotion-preview-list">
            {chosen.map((student) => {
              const nextClass = getNextClass(student.classId);
              return (
                <div key={student.id}>
                  <span>
                    <strong>{getStudentFullName(student)}</strong>
                    <small>{student.admissionNumber}</small>
                  </span>
                  <strong>{student.className}</strong>
                  <ArrowRight aria-hidden="true" size={15} />
                  <span className={nextClass ? "" : "student-completion-text"}>
                    {nextClass?.name ?? "Basic school completed"}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="student-promotion-note">
            <Info aria-hidden="true" size={15} /> Promotion updates current
            placement and adds a dated history entry. Retention keeps the class
            and records a new academic-year history entry.
          </div>
          {message && <FeedbackMessage tone="error">{message}</FeedbackMessage>}
          <div className="student-modal-actions">
            <StudentButton
              onClick={confirmRetention}
              type="button"
              variant="secondary"
            >
              Retain selected
            </StudentButton>
            <StudentButton onClick={confirmPromotion} type="button">
              Confirm promotion / completion
            </StudentButton>
          </div>
        </StudentModal>
      )}
    </div>
  );
}

function StudentLifecycle({
  schoolId,
  canManage,
}: {
  schoolId: string;
  canManage: boolean;
}) {
  const { students, updateLifecycle } = useStudentManagement();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord>();
  const [operation, setOperation] =
    useState<Extract<StudentStatus, "transferred" | "withdrawn" | "archived">>(
      "transferred",
    );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");
  const [destination, setDestination] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const scoped = students
    .filter((student) => student.schoolId === schoolId)
    .filter((student) => {
      const term = query.toLocaleLowerCase().trim();
      return (
        !term ||
        getStudentFullName(student).toLocaleLowerCase().includes(term) ||
        student.admissionNumber.toLocaleLowerCase().includes(term)
      );
    })
    .filter((student) =>
      statusFilter === "all" ? true : student.status === statusFilter,
    );

  function openLifecycle(student: StudentRecord) {
    setSelectedStudent(student);
    setOperation(student.status === "archived" ? "archived" : "transferred");
    setDate(new Date().toISOString().slice(0, 10));
    setReason("");
    setDestination("");
    setNotes("");
    setError("");
  }

  function saveLifecycle() {
    if (!selectedStudent) return;
    if (!reason.trim()) {
      setError(
        operation === "archived"
          ? "Enter the reason for archiving this record."
          : `Enter a reason for marking this student ${operation}.`,
      );
      return;
    }
    if (operation === "transferred" && !destination.trim()) {
      setError("Enter the destination school, or type “Not known”.");
      return;
    }
    updateLifecycle(
      schoolId,
      selectedStudent.id,
      operation,
      {
        date,
        reason: reason.trim(),
        destination: destination.trim(),
        notes: notes.trim(),
      },
      "Esi Boateng · School administrator",
    );
    setMessage(
      `${getStudentFullName(selectedStudent)} marked ${operation}. The historical record remains available.`,
    );
    setSelectedStudent(undefined);
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Record student transfers, withdrawals, and archives without deleting historical school records."
        title="Student lifecycle"
      />
      <div className="student-lifecycle-notice">
        <History aria-hidden="true" size={16} /> Student records are never
        permanently deleted from this workflow. Changes are added to the
        student's history.
      </div>
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}
      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Student status records</h3>
            <p>{scoped.length} students in this view</p>
          </div>
          <label className="student-search-field">
            <span className="sr-only">Search lifecycle records</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or admission number"
              value={query}
            />
          </label>
        </div>
        <div className="student-filter-row">
          <select
            aria-label="Filter lifecycle records by status"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="transferred">Transferred</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="archived">Archived</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        {scoped.length ? (
          <StudentDataTable>
            <thead>
              <tr>
                <th>Student</th>
                <th>Admission number</th>
                <th>Class</th>
                <th>Status</th>
                <th>Lifecycle details</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {scoped.map((student) => (
                <tr key={student.id}>
                  <td>
                    <strong>{getStudentFullName(student)}</strong>
                    <small>{student.admissionDate}</small>
                  </td>
                  <td>{student.admissionNumber}</td>
                  <td>{student.className}</td>
                  <td>
                    <StudentStatusBadge status={student.status} />
                  </td>
                  <td>
                    {student.status === "transferred"
                      ? `${student.transferDestination ?? "Destination not recorded"} · ${student.transferReason ?? ""}`
                      : student.status === "withdrawn"
                        ? `${student.withdrawalReason ?? "Reason not recorded"} · ${student.withdrawalDate ? formatDate(student.withdrawalDate) : ""}`
                        : "—"}
                  </td>
                  <td>
                    {canManage ? (
                      <button
                        className="student-table-action"
                        onClick={() => openLifecycle(student)}
                        type="button"
                      >
                        {student.status === "archived"
                          ? "Review"
                          : "Update status"}{" "}
                        <ChevronRight aria-hidden="true" size={14} />
                      </button>
                    ) : (
                      <span className="student-readonly-label">View only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </StudentDataTable>
        ) : (
          <StudentEmptyState
            description="No records match the selected search and status."
            title="No student records found"
          />
        )}
      </section>

      {selectedStudent && (
        <StudentModal
          description={`${getStudentFullName(selectedStudent)} · ${selectedStudent.admissionNumber}`}
          onClose={() => setSelectedStudent(undefined)}
          title="Confirm student status change"
        >
          <div className="student-confirm-warning">
            <UserRoundX aria-hidden="true" size={18} /> This action changes the
            student's current status. It will be recorded in the history and
            cannot be undone from this prototype.
          </div>
          <div className="student-form-grid">
            <StudentField label="New status" name="lifecycle-status" required>
              <select
                onChange={(event) =>
                  setOperation(event.target.value as typeof operation)
                }
                value={operation}
              >
                <option value="transferred">Transferred</option>
                <option value="withdrawn">Withdrawn</option>
                <option value="archived">Archive record</option>
              </select>
            </StudentField>
            <StudentField
              label={
                operation === "archived"
                  ? "Archive date"
                  : `${operation === "withdrawn" ? "Withdrawal" : "Transfer"} date`
              }
              name="lifecycle-date"
              required
            >
              <input
                onChange={(event) => setDate(event.target.value)}
                type="date"
                value={date}
              />
            </StudentField>
            {operation === "transferred" && (
              <StudentField
                label="Destination school"
                name="lifecycle-destination"
                required
              >
                <input
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="School name or Not known"
                  value={destination}
                />
              </StudentField>
            )}
            <StudentField label="Reason" name="lifecycle-reason" required>
              <input
                onChange={(event) => setReason(event.target.value)}
                placeholder="Add a brief reason"
                value={reason}
              />
            </StudentField>
            <StudentField label="Administrative notes" name="lifecycle-notes">
              <textarea
                onChange={(event) => setNotes(event.target.value)}
                rows={2}
                value={notes}
              />
            </StudentField>
          </div>
          {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
          <div className="student-modal-actions">
            <StudentButton
              onClick={() => setSelectedStudent(undefined)}
              type="button"
              variant="secondary"
            >
              Cancel
            </StudentButton>
            <StudentButton
              onClick={saveLifecycle}
              type="button"
              variant="danger"
            >
              Confirm status change
            </StudentButton>
          </div>
        </StudentModal>
      )}
    </div>
  );
}

interface ImportPreviewRow {
  rowNumber: number;
  fullName: string;
  admissionNumber: string;
  className: string;
  guardian: string;
  phone: string;
  errors: string[];
  input?: {
    schoolId: string;
    admissionNumber?: string;
    applicant: ApplicantInformation;
  };
}

const importMappings = [
  {
    key: "admissionnumber",
    label: "Admission number",
    required: false,
    aliases: ["studentnumber", "admissionno"],
  },
  {
    key: "firstname",
    label: "First name",
    required: true,
    aliases: ["givenname", "studentfirstname"],
  },
  {
    key: "middlename",
    label: "Middle name",
    required: false,
    aliases: ["othernames"],
  },
  {
    key: "surname",
    label: "Surname",
    required: true,
    aliases: ["lastname", "familyname"],
  },
  {
    key: "dateofbirth",
    label: "Date of birth",
    required: true,
    aliases: ["dob", "birthdate"],
  },
  { key: "gender", label: "Gender", required: true, aliases: [] },
  {
    key: "class",
    label: "Class",
    required: false,
    aliases: ["classname", "proposedclass"],
  },
  {
    key: "academicyear",
    label: "Academic year",
    required: false,
    aliases: ["year"],
  },
  {
    key: "admissionterm",
    label: "Admission term",
    required: false,
    aliases: ["term"],
  },
  { key: "nationality", label: "Nationality", required: false, aliases: [] },
  {
    key: "residentialaddress",
    label: "Residential address",
    required: true,
    aliases: ["address"],
  },
  {
    key: "previousschool",
    label: "Previous school",
    required: false,
    aliases: [],
  },
  {
    key: "previousclass",
    label: "Previous class",
    required: false,
    aliases: [],
  },
  {
    key: "guardianfullname",
    label: "Guardian full name",
    required: true,
    aliases: ["guardianname"],
  },
  {
    key: "guardianrelationship",
    label: "Guardian relationship",
    required: true,
    aliases: ["relationship"],
  },
  {
    key: "guardianphone",
    label: "Guardian phone",
    required: true,
    aliases: ["phone", "guardianphonenumber"],
  },
  {
    key: "guardianemail",
    label: "Guardian email",
    required: false,
    aliases: ["email"],
  },
  {
    key: "guardianaddress",
    label: "Guardian address",
    required: false,
    aliases: [],
  },
] as const;

function buildImportPreview(
  rows: RawImportRow[],
  mapping: Record<string, string>,
  schoolId: string,
  students: StudentRecord[],
): ImportPreviewRow[] {
  const stagedIdentifiers = new Set<string>();
  const stagedAdmissionNumbers = new Set<string>();
  const stagedClassCounts = new Map<string, number>();
  return rows.map(({ rowNumber, values }) => {
    const get = (field: string) =>
      values[mapping[field] ?? field]?.trim() ?? "";
    const firstName = get("firstname");
    const middleName = get("middlename");
    const surname = get("surname");
    const dateOfBirth = get("dateofbirth");
    const genderValue = get("gender");
    const address = get("residentialaddress");
    const classValue = get("class");
    const classId = classValue ? getImportClassId(classValue) : "";
    const guardianName = get("guardianfullname");
    const guardianRelationship = get("guardianrelationship");
    const guardianPhone = get("guardianphone");
    const admissionNumber = get("admissionnumber");
    const errors: string[] = [];
    if (!firstName) errors.push("First name is required.");
    if (!surname) errors.push("Surname is required.");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
      Number.isNaN(Date.parse(dateOfBirth))
    ) {
      errors.push("Date of birth must use YYYY-MM-DD.");
    }
    if (
      !["female", "male", "prefer not to say"].includes(
        genderValue.toLocaleLowerCase(),
      )
    ) {
      errors.push("Gender must be Female, Male, or Prefer not to say.");
    }
    if (!address) errors.push("Residential address is required.");
    if (classValue && !classId)
      errors.push(`Class "${classValue}" was not recognised.`);
    if (!guardianName) errors.push("Guardian full name is required.");
    if (!guardianRelationship)
      errors.push("Guardian relationship is required.");
    if (!/^(?:\+?233|0)\d{9}$/.test(guardianPhone.replace(/[\s-]/g, ""))) {
      errors.push("Guardian phone is not a valid Ghanaian number.");
    }
    const studentKey = `${schoolId}|${firstName.toLocaleLowerCase()}|${surname.toLocaleLowerCase()}|${dateOfBirth}`;
    const admissionKey = admissionNumber.toLocaleLowerCase();
    const duplicate =
      students.some(
        (student) =>
          student.schoolId === schoolId &&
          ((admissionNumber &&
            student.admissionNumber.toLocaleLowerCase() === admissionKey) ||
            `${schoolId}|${student.firstName.toLocaleLowerCase()}|${student.surname.toLocaleLowerCase()}|${student.dateOfBirth}` ===
              studentKey),
      ) ||
      (Boolean(admissionNumber) && stagedAdmissionNumbers.has(admissionKey)) ||
      stagedIdentifiers.has(studentKey);
    if (duplicate) {
      errors.push("Duplicate student in this school or import file.");
    }
    stagedIdentifiers.add(studentKey);
    if (admissionNumber) stagedAdmissionNumbers.add(admissionKey);
    if (classId && !duplicate) {
      const selectedClass = getClassById(classId);
      if (selectedClass) {
        const stagedCount = stagedClassCounts.get(classId) ?? 0;
        const currentCount = students.filter(
          (student) =>
            student.classId === classId && student.status === "active",
        ).length;
        if (currentCount + stagedCount >= selectedClass.capacity) {
          errors.push(`${selectedClass.name} is at capacity.`);
        } else if (!errors.length) {
          stagedClassCounts.set(classId, stagedCount + 1);
        }
      }
    }
    const gender: Gender | "" =
      genderValue.toLocaleLowerCase() === "female"
        ? "Female"
        : genderValue.toLocaleLowerCase() === "male"
          ? "Male"
          : genderValue
            ? "Prefer not to say"
            : "";
    const applicant: ApplicantInformation = {
      firstName,
      middleName,
      surname,
      dateOfBirth,
      gender,
      nationality: get("nationality") || "Ghanaian",
      address,
      previousSchool: get("previousschool"),
      previousClass: get("previousclass"),
      proposedClassId: classId ?? "",
      academicYear: get("academicyear") || CURRENT_ACADEMIC_YEAR,
      admissionTerm: (["Term 1", "Term 2", "Term 3"].includes(
        get("admissionterm"),
      )
        ? get("admissionterm")
        : CURRENT_ADMISSION_TERM) as AdmissionTerm,
      guardians: [
        {
          id: `import-guardian-${rowNumber}`,
          fullName: guardianName,
          relationship: guardianRelationship,
          phone: guardianPhone,
          email: get("guardianemail"),
          address: get("guardianaddress") || address,
          occupation: "",
          isPrimary: true,
          isEmergencyContact: true,
        },
      ],
      documents: [],
    };
    const input = {
      schoolId,
      ...(admissionNumber ? { admissionNumber } : {}),
      applicant,
    };
    return {
      rowNumber,
      fullName: [firstName, middleName, surname].filter(Boolean).join(" "),
      admissionNumber: admissionNumber || "Generated on import",
      className: getClassById(classId ?? "")?.name ?? "Awaiting placement",
      guardian: guardianName || "—",
      phone: guardianPhone || "—",
      errors,
      ...(errors.length ? {} : { input }),
    };
  });
}

function StudentImportExport({
  schoolId,
  canManage,
}: {
  schoolId: string;
  canManage: boolean;
}) {
  const { students, importStudents } = useStudentManagement();
  const [rows, setRows] = useState<RawImportRow[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const scoped = students.filter((student) => student.schoolId === schoolId);
  const headers = rows[0] ? Object.keys(rows[0].values) : [];
  const preview = useMemo(
    () => buildImportPreview(rows, mapping, schoolId, scoped),
    [mapping, rows, schoolId, scoped],
  );
  const validRows = preview.filter((row) => row.input);

  function setDefaultMapping(nextRows: RawImportRow[]) {
    const available = Object.keys(nextRows[0]?.values ?? {});
    const nextMapping: Record<string, string> = {};
    for (const field of importMappings) {
      const match = [field.key, ...field.aliases].find((key) =>
        available.includes(key),
      );
      if (match) nextMapping[field.key] = match;
    }
    setMapping(nextMapping);
  }

  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setSummary("");
    setBusy(true);
    try {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error("Choose a file smaller than 10 MB.");
      }
      const parsed = await readStudentImportFile(file);
      setRows(parsed);
      setDefaultMapping(parsed);
      setFileName(file.name);
      if (!parsed.length) setError("No student rows were found in this file.");
    } catch (readError) {
      setRows([]);
      setFileName("");
      setError(
        readError instanceof Error
          ? readError.message
          : "The file could not be read.",
      );
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  async function exportRecords(format: "csv" | "xlsx") {
    setError("");
    try {
      if (format === "csv") {
        exportStudentsCsv(scoped);
      } else {
        await exportStudentsXlsx(scoped);
      }
    } catch (exportError) {
      setError(
        exportError instanceof Error
          ? exportError.message
          : "Student records could not be exported.",
      );
    }
  }

  async function downloadTemplate(format: "csv" | "xlsx") {
    setError("");
    try {
      await downloadImportTemplate(format);
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "The import template could not be downloaded.",
      );
    }
  }

  function confirmImport() {
    if (!canManage) return;
    if (!validRows.length) {
      setError("There are no valid student rows to import.");
      return;
    }
    try {
      const result = importStudents(
        validRows.map((row) => row.input!),
        "Esi Boateng · School administrator",
      );
      setSummary(
        `${result.imported.length} student records imported. ${result.skipped} duplicate or invalid rows were skipped.`,
      );
      setRows([]);
      setFileName("");
      setError("");
    } catch (importError) {
      setError(
        importError instanceof Error
          ? importError.message
          : "Student records could not be imported.",
      );
    }
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Validate, map, preview, and export student records in CSV or Excel .xlsx format."
        title="Import and export students"
        action={
          <div className="student-heading-actions">
            <StudentButton
              onClick={() => void exportRecords("csv")}
              type="button"
              variant="secondary"
            >
              <ArrowDownToLine aria-hidden="true" size={15} /> Export CSV
            </StudentButton>
            <StudentButton
              onClick={() => void exportRecords("xlsx")}
              type="button"
              variant="secondary"
            >
              <FileSpreadsheet aria-hidden="true" size={15} /> Export Excel
            </StudentButton>
          </div>
        }
      />
      <div className="student-import-security-note">
        <Info aria-hidden="true" size={16} /> Student personal information is
        sensitive. Use a secure, authorised device; this prototype processes
        files in browser memory and does not upload them.
      </div>
      {summary && <FeedbackMessage tone="success">{summary}</FeedbackMessage>}
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}

      <div className="student-import-layout">
        <section className="student-table-card student-import-card">
          <div className="student-form-intro">
            <span className="student-form-step-icon">
              <FileUp aria-hidden="true" size={19} />
            </span>
            <div>
              <h3>Import student records</h3>
              <p>CSV or modern Excel workbook (.xlsx), up to 10 MB.</p>
            </div>
          </div>
          <div className="student-template-actions">
            <button onClick={() => void downloadTemplate("csv")} type="button">
              Download CSV template
            </button>
            <button onClick={() => void downloadTemplate("xlsx")} type="button">
              Download Excel template
            </button>
          </div>
          <label className="student-import-dropzone">
            <span className="student-import-drop-icon">
              <FileSpreadsheet aria-hidden="true" size={22} />
            </span>
            <strong>
              {busy ? "Reading file…" : fileName || "Choose student file"}
            </strong>
            <small>CSV / .xlsx · maximum 10 MB</small>
            <input
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              aria-label="Choose CSV or Excel student file"
              disabled={!canManage || busy}
              onChange={loadFile}
              type="file"
            />
          </label>
          {!canManage && (
            <p className="student-inline-hint">
              Your role can view student records but cannot import them.
            </p>
          )}
          <div className="student-import-required-fields">
            <strong>Required columns</strong>
            <p>
              First name, surname, date of birth (YYYY-MM-DD), gender,
              residential address, guardian name, relationship, and Ghanaian
              phone.
            </p>
          </div>
        </section>
        <section className="student-table-card student-export-card">
          <div className="student-form-intro">
            <span className="student-form-step-icon">
              <ArrowDownToLine aria-hidden="true" size={19} />
            </span>
            <div>
              <h3>Export school records</h3>
              <p>Exports only the currently active school's student records.</p>
            </div>
          </div>
          <div className="student-export-summary">
            <strong>{scoped.length}</strong>
            <span>student records ready to export</span>
          </div>
          <div className="student-export-actions">
            <StudentButton
              onClick={() => void exportRecords("csv")}
              type="button"
              variant="secondary"
            >
              Download CSV
            </StudentButton>
            <StudentButton
              onClick={() => void exportRecords("xlsx")}
              type="button"
              variant="secondary"
            >
              Download Excel .xlsx
            </StudentButton>
          </div>
        </section>
      </div>

      {rows.length > 0 && (
        <section className="student-table-card">
          <div className="student-table-toolbar">
            <div>
              <h3>Column mapping and import preview</h3>
              <p>
                {fileName} · {rows.length} rows detected · {validRows.length}{" "}
                ready to import
              </p>
            </div>
            <StudentButton
              disabled={!canManage || !validRows.length}
              onClick={confirmImport}
              type="button"
            >
              Import {validRows.length} valid rows
            </StudentButton>
          </div>
          <div className="student-column-mapping">
            {importMappings.map((field) => (
              <label key={field.key}>
                <span>
                  {field.label}
                  {field.required && <b> *</b>}
                </span>
                <select
                  aria-label={`Map ${field.label}`}
                  onChange={(event) =>
                    setMapping((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }))
                  }
                  value={mapping[field.key] ?? ""}
                >
                  <option value="">Do not map</option>
                  {headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <StudentDataTable>
            <thead>
              <tr>
                <th>Row</th>
                <th>Applicant</th>
                <th>Admission number</th>
                <th>Proposed class</th>
                <th>Primary guardian</th>
                <th>Validation</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((row) => (
                <tr key={row.rowNumber}>
                  <td>{row.rowNumber}</td>
                  <td>
                    <strong>{row.fullName || "Name missing"}</strong>
                  </td>
                  <td>{row.admissionNumber}</td>
                  <td>{row.className}</td>
                  <td>
                    {row.guardian}
                    <small>{row.phone}</small>
                  </td>
                  <td>
                    {row.errors.length ? (
                      <span className="student-import-error-list">
                        {row.errors.join(" ")}
                      </span>
                    ) : (
                      <span className="student-import-valid">
                        <CheckCircle2 aria-hidden="true" size={14} /> Ready
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </StudentDataTable>
        </section>
      )}
    </div>
  );
}

function StudentReports({ schoolId }: { schoolId: string }) {
  const { students } = useStudentManagement();
  const [year, setYear] = useState("all");
  const [term, setTerm] = useState("all");
  const [classId, setClassId] = useState("all");
  const schoolStudents = students
    .filter((student) => student.schoolId === schoolId)
    .filter((student) => year === "all" || student.academicYear === year)
    .filter((student) => term === "all" || student.currentTerm === term)
    .filter((student) => classId === "all" || student.classId === classId);
  const active = schoolStudents.filter(
    (student) => student.status === "active",
  );
  const reports = [
    { label: "Enrolled population", value: active.length, icon: GraduationCap },
    {
      label: "Female students",
      value: active.filter((student) => student.gender === "Female").length,
      icon: Users,
    },
    {
      label: "Male students",
      value: active.filter((student) => student.gender === "Male").length,
      icon: Users,
    },
    {
      label: "New admissions",
      value: active.filter(
        (student) => student.admissionYear === year || year === "all",
      ).length,
      icon: CheckCircle2,
    },
    {
      label: "Unassigned students",
      value: schoolStudents.filter(
        (student) => student.status === "pending_placement",
      ).length,
      icon: ShieldAlert,
    },
    {
      label: "Transferred",
      value: schoolStudents.filter(
        (student) => student.status === "transferred",
      ).length,
      icon: ArrowRight,
    },
    {
      label: "Withdrawn",
      value: schoolStudents.filter((student) => student.status === "withdrawn")
        .length,
      icon: UserRoundX,
    },
  ];
  const levelData = ["KG", "Primary", "JHS"].map((level) => {
    const count = active.filter((student) => student.level === level).length;
    return {
      label: level,
      value: active.length ? (count / active.length) * 100 : 0,
      display: `${count} students`,
    };
  });
  const genderData = ["Female", "Male", "Prefer not to say"].map((gender) => {
    const count = active.filter((student) => student.gender === gender).length;
    return {
      label: gender,
      value: active.length ? (count / active.length) * 100 : 0,
      display: `${count} students`,
    };
  });
  const classData = BASIC_SCHOOL_CLASSES.map((schoolClass) => {
    const count = active.filter(
      (student) => student.classId === schoolClass.id,
    ).length;
    return {
      label: schoolClass.name,
      value: count,
      capacity: schoolClass.capacity,
    };
  }).filter((item) => item.value > 0);

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Review population, admissions, and lifecycle trends for the selected school and academic period."
        title="Student reports"
        action={
          <div className="student-heading-actions">
            <StudentButton
              onClick={() =>
                exportStudentsCsv(
                  schoolStudents,
                  "student-enrolment-report.csv",
                )
              }
              type="button"
              variant="secondary"
            >
              <ArrowDownToLine aria-hidden="true" size={15} /> Export
            </StudentButton>
            <StudentButton
              onClick={() => window.print()}
              type="button"
              variant="secondary"
            >
              Print report
            </StudentButton>
          </div>
        }
      />
      <div className="student-filter-row student-report-filters">
        <select
          aria-label="Report academic year"
          onChange={(event) => setYear(event.target.value)}
          value={year}
        >
          <option value="all">All academic years</option>
          <option value="2026/27">2026/27</option>
          <option value="2027/28">2027/28</option>
        </select>
        <select
          aria-label="Report term"
          onChange={(event) => setTerm(event.target.value)}
          value={term}
        >
          <option value="all">All terms</option>
          <option value="Term 1">Term 1</option>
          <option value="Term 2">Term 2</option>
          <option value="Term 3">Term 3</option>
        </select>
        <select
          aria-label="Report class"
          onChange={(event) => setClassId(event.target.value)}
          value={classId}
        >
          <option value="all">All classes</option>
          {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
            <option key={schoolClass.id} value={schoolClass.id}>
              {schoolClass.name}
            </option>
          ))}
        </select>
      </div>
      <div className="student-report-metrics">
        {reports.map((item) => (
          <StudentMetric
            detail="Selected academic scope"
            icon={item.icon}
            key={item.label}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>
      <div className="student-dashboard-grid">
        <BarList items={levelData} title="Enrolment by educational level" />
        <BarList items={genderData} title="Gender distribution" />
        <DashboardPanel
          title="Lifecycle and enrolment summary"
          note="School-scoped records for selected period"
        >
          <div className="student-report-lifecycle">
            {reports.slice(2).map((item) => (
              <div key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </DashboardPanel>
      </div>
      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Enrolment by class</h3>
            <p>Population against configured class capacity</p>
          </div>
        </div>
        {classData.length ? (
          <StudentDataTable>
            <thead>
              <tr>
                <th>Class / stream</th>
                <th>Education level</th>
                <th>Students</th>
                <th>Capacity</th>
                <th>Utilisation</th>
              </tr>
            </thead>
            <tbody>
              {classData.map((item) => {
                const schoolClass = BASIC_SCHOOL_CLASSES.find(
                  (candidate) => candidate.name === item.label,
                );
                return (
                  <tr key={item.label}>
                    <td>
                      <strong>{item.label}</strong>
                    </td>
                    <td>{schoolClass?.level}</td>
                    <td>{item.value}</td>
                    <td>{item.capacity}</td>
                    <td>{Math.round((item.value / item.capacity) * 100)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </StudentDataTable>
        ) : (
          <StudentEmptyState
            description="Change report filters to see student population."
            title="No report data"
          />
        )}
      </section>
      <div className="student-report-scope-note">
        This report contains demonstration records for one school. It is not a
        live operational or audited report.
      </div>
    </div>
  );
}

function StudentRecordSettings({
  schoolId,
  canManage,
}: {
  schoolId: string;
  canManage: boolean;
}) {
  const { admissionNumberSettings, students, updateAdmissionNumberSetting } =
    useStudentManagement();
  const current = admissionNumberSettings.find(
    (item) => item.schoolId === schoolId,
  ) ?? {
    schoolId,
    schoolCode: "SCH",
    format: DEFAULT_ADMISSION_NUMBER_FORMAT,
  };
  const [schoolCode, setSchoolCode] = useState(current.schoolCode);
  const [format, setFormat] = useState(current.format);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const usedNumbers = students
    .filter((student) => student.schoolId === schoolId)
    .map((student) => student.admissionNumber);
  let preview = "";
  let formatError = "";
  try {
    preview = createAdmissionNumber(
      { ...current, schoolCode, format },
      "2027/28",
      usedNumbers,
    );
  } catch (previewError) {
    formatError =
      previewError instanceof Error
        ? previewError.message
        : "Unable to preview this format.";
  }

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage) return;
    if (!/^[A-Za-z0-9-]{2,8}$/.test(schoolCode.trim())) {
      setError("Use a school code with 2–8 letters, numbers, or hyphens.");
      return;
    }
    try {
      createAdmissionNumber(
        { ...current, schoolCode, format },
        "2027/28",
        usedNumbers,
      );
    } catch (validationError) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : "Check the number format.",
      );
      return;
    }
    updateAdmissionNumberSetting(schoolId, { schoolCode, format });
    setError("");
    setSaved("Admission numbering settings saved for this school session.");
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Configure school-specific admission identifiers and progression review policy."
        title="Student record settings"
      />
      {saved && <FeedbackMessage tone="success">{saved}</FeedbackMessage>}
      <div className="student-profile-grid">
        <section className="student-profile-card">
          <header>
            <h3>Admission number format</h3>
            <p>
              Unique within the active school; admission numbers are not global
              identifiers.
            </p>
          </header>
          <form
            className="student-profile-card-body student-settings-form"
            onSubmit={saveSettings}
          >
            <div className="student-form-grid">
              <StudentField
                label="School code"
                name="admission-school-code"
                required
                hint="2–8 letters, numbers or hyphens."
              >
                <input
                  disabled={!canManage}
                  id="admission-school-code"
                  maxLength={8}
                  onChange={(event) => setSchoolCode(event.target.value)}
                  value={schoolCode}
                />
              </StudentField>
              <StudentField
                label="Number format"
                name="admission-number-format"
                required
                hint="Use {school}, {year}, and {sequence:0000}."
              >
                <input
                  disabled={!canManage}
                  id="admission-number-format"
                  onChange={(event) => setFormat(event.target.value)}
                  value={format}
                />
              </StudentField>
            </div>
            <div className="student-number-preview">
              <span>
                <GraduationCap aria-hidden="true" size={17} />
              </span>
              <div>
                <small>Next number preview</small>
                <strong>{preview || "Format not valid"}</strong>
              </div>
            </div>
            {formatError && (
              <FeedbackMessage tone="error">{formatError}</FeedbackMessage>
            )}
            {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
            {canManage && (
              <div className="student-modal-actions">
                <StudentButton type="submit">
                  Save numbering settings
                </StudentButton>
              </div>
            )}
            {!canManage && (
              <p className="student-inline-hint">
                Your role can view, but not change, student record settings.
              </p>
            )}
          </form>
        </section>
        <ProgressionPolicyPanel canManage={canManage} schoolId={schoolId} />
      </div>
      <div className="student-import-security-note">
        <Info aria-hidden="true" size={16} /> Admission numbers are only unique
        within a school. The school ID must always be included in backend
        uniqueness constraints.
      </div>
    </div>
  );
}

function ProgressionPolicyPanel({
  schoolId,
  canManage,
}: {
  schoolId: string;
  canManage: boolean;
}) {
  const { progressionPolicies, updateProgressionPolicy } =
    useStudentManagement();
  const [policy, setPolicy] = useState(
    progressionPolicies[schoolId] ?? "headteacher_review",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPolicy(progressionPolicies[schoolId] ?? "headteacher_review");
    setMessage("");
  }, [progressionPolicies, schoolId]);

  function savePolicy() {
    updateProgressionPolicy(schoolId, policy);
    setMessage("Progression approval policy saved for this school.");
  }

  return (
    <section className="student-profile-card">
      <header>
        <h3>Progression rules</h3>
        <p>
          Class movement always requires a preview and confirmation in this
          prototype.
        </p>
      </header>
      <div className="student-profile-card-body student-settings-form">
        <StudentField
          label="Promotion approval policy"
          name="progression-policy"
        >
          <select
            disabled={!canManage}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "headteacher_review" ||
                value === "administrator_review"
              ) {
                setPolicy(value);
              }
            }}
            value={policy}
          >
            <option value="headteacher_review">
              Headteacher review required
            </option>
            <option value="administrator_review">
              School administrator may approve
            </option>
          </select>
        </StudentField>
        <div className="student-progression-policy-note">
          KG 1 → KG 2 → Primary 1–6 → JHS 1–3. JHS 3 progression results in a
          completion status, never an automatic basic-school placement.
        </div>
        {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}
        {canManage && (
          <StudentButton onClick={savePolicy} type="button" variant="secondary">
            <Settings2 aria-hidden="true" size={15} /> Save progression rule
          </StudentButton>
        )}
      </div>
    </section>
  );
}
