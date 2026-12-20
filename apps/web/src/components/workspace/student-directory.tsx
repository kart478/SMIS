"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FilterX,
  GraduationCap,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import {
  BASIC_SCHOOL_CLASSES,
  CURRENT_ACADEMIC_YEAR,
  CURRENT_ADMISSION_TERM,
  DEFAULT_ADMISSION_NUMBER_FORMAT,
  createAdmissionNumber,
  type AdmissionTerm,
  type ApplicantInformation,
  type Gender,
  type StudentDocument,
  type StudentGuardian,
  type StudentRecord,
} from "./student-management-model";
import {
  createDocument,
  useStudentManagement,
} from "./student-management-store";
import {
  FeedbackMessage,
  StudentAvatar,
  StudentButton,
  StudentDataTable,
  StudentEmptyState,
  StudentField,
  StudentModal,
  StudentPageHeading,
  StudentStatusBadge,
  canManageStudents,
} from "./student-management-ui";
import { exportStudentsCsv, exportStudentsXlsx } from "./student-management-io";
import { StudentProfile } from "./student-profile";

const pageSize = 8;

function studentName(student: StudentRecord) {
  return [student.firstName, student.middleName, student.surname]
    .filter(Boolean)
    .join(" ");
}

export function StudentDirectoryPage({
  schoolId,
  role,
  startInRegistration = false,
}: {
  schoolId: string;
  role: "school_owner" | "school_administrator" | "headteacher" | "teacher";
  startInRegistration?: boolean;
}) {
  const { students, assignStudent } = useStudentManagement();
  const canManage = canManageStudents(role);
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState<"name" | "admission" | "date">(
    "name",
  );
  const [sortAscending, setSortAscending] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [profileId, setProfileId] = useState<string>();
  const [showRegistration, setShowRegistration] = useState(startInRegistration);
  const [showPlacement, setShowPlacement] = useState(false);
  const [placementClass, setPlacementClass] = useState("");
  const [placementError, setPlacementError] = useState("");
  const [feedback, setFeedback] = useState("");

  const scopedStudents = students.filter((student) => {
    if (student.schoolId !== schoolId) return false;
    if (role === "teacher") {
      return student.classId === "primary-5-a" && student.status === "active";
    }
    return true;
  });
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return scopedStudents
      .filter((student) => {
        if (!term) return true;
        return [
          studentName(student),
          student.admissionNumber,
          student.className,
          ...(role === "teacher"
            ? []
            : [
                student.guardians.find((guardian) => guardian.isPrimary)
                  ?.phone ?? "",
              ]),
        ].some((value) => value.toLocaleLowerCase().includes(term));
      })
      .filter(
        (student) => classFilter === "all" || student.classId === classFilter,
      )
      .filter(
        (student) => genderFilter === "all" || student.gender === genderFilter,
      )
      .filter(
        (student) => levelFilter === "all" || student.level === levelFilter,
      )
      .filter(
        (student) =>
          yearFilter === "all" || student.academicYear === yearFilter,
      )
      .filter(
        (student) => statusFilter === "all" || student.status === statusFilter,
      )
      .sort((a, b) => {
        const valueA =
          sortField === "name"
            ? studentName(a)
            : sortField === "admission"
              ? a.admissionNumber
              : a.admissionDate;
        const valueB =
          sortField === "name"
            ? studentName(b)
            : sortField === "admission"
              ? b.admissionNumber
              : b.admissionDate;
        return (
          (valueA.localeCompare(valueB) || a.id.localeCompare(b.id)) *
          (sortAscending ? 1 : -1)
        );
      });
  }, [
    classFilter,
    genderFilter,
    levelFilter,
    query,
    scopedStudents,
    sortAscending,
    sortField,
    statusFilter,
    yearFilter,
    role,
  ]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pagedStudents = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const selectedStudents = filtered.filter((student) =>
    selectedIds.includes(student.id),
  );
  const pageSelected =
    pagedStudents.length > 0 &&
    pagedStudents.every((student) => selectedIds.includes(student.id));
  const activeProfile = scopedStudents.find(
    (student) => student.id === profileId,
  );

  function resetFilters() {
    setQuery("");
    setClassFilter("all");
    setGenderFilter("all");
    setLevelFilter("all");
    setYearFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  function toggleSort(field: "name" | "admission" | "date") {
    setPage(1);
    if (sortField === field) {
      setSortAscending((current) => !current);
    } else {
      setSortField(field);
      setSortAscending(true);
    }
  }

  function toggleStudent(studentId: string) {
    setSelectedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    );
  }

  function togglePage() {
    const pageIds = pagedStudents.map((student) => student.id);
    setSelectedIds((current) =>
      pageSelected
        ? current.filter((id) => !pageIds.includes(id))
        : [...new Set([...current, ...pageIds])],
    );
  }

  async function exportSelected(format: "csv" | "xlsx") {
    if (!selectedStudents.length) {
      setFeedback("Select at least one student to export.");
      return;
    }
    setFeedback("");
    try {
      if (format === "csv") {
        exportStudentsCsv(selectedStudents, "selected-student-records.csv");
      } else {
        await exportStudentsXlsx(selectedStudents);
      }
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "The selected student records could not be exported.",
      );
    }
  }

  function printSelected() {
    if (!selectedStudents.length) {
      setFeedback("Select at least one student before printing.");
      return;
    }
    window.print();
  }

  function applyBulkPlacement() {
    if (!placementClass) {
      setPlacementError("Select the class to assign.");
      return;
    }
    const selectedClass = BASIC_SCHOOL_CLASSES.find(
      (item) => item.id === placementClass,
    );
    if (!selectedClass) {
      setPlacementError("The selected class is not available.");
      return;
    }
    const currentCount = scopedStudents.filter(
      (student) =>
        student.classId === placementClass && student.status === "active",
    ).length;
    const additionalStudents = selectedStudents.filter(
      (student) => student.classId !== placementClass,
    ).length;
    if (currentCount + additionalStudents > selectedClass.capacity) {
      setPlacementError(
        `${selectedClass.name} has ${selectedClass.capacity - currentCount} available places, but ${selectedStudents.length} students are selected.`,
      );
      return;
    }
    try {
      selectedStudents.forEach((student) =>
        assignStudent(
          schoolId,
          student.id,
          placementClass,
          CURRENT_ACADEMIC_YEAR,
          CURRENT_ADMISSION_TERM,
          "Esi Boateng · School administrator",
        ),
      );
    } catch (error) {
      setPlacementError(
        error instanceof Error
          ? error.message
          : "The selected learners could not be assigned.",
      );
      return;
    }
    setSelectedIds([]);
    setShowPlacement(false);
    setPlacementClass("");
    setPlacementError("");
    setFeedback(
      `${selectedStudents.length} students assigned to ${selectedClass.name}.`,
    );
  }

  if (activeProfile) {
    return (
      <StudentProfile
        canManage={canManage}
        onBack={() => setProfileId(undefined)}
        role={role}
        student={activeProfile}
      />
    );
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description={
          role === "teacher"
            ? "Learners in your assigned Primary 5 A class."
            : "Search, filter, and maintain school enrolment records."
        }
        title="Student directory"
        action={
          canManage ? (
            <StudentButton
              icon="right"
              onClick={() => setShowRegistration(true)}
              type="button"
            >
              Register student
            </StudentButton>
          ) : undefined
        }
      />

      <div className="student-directory-summary">
        <div>
          <span className="student-summary-icon">
            <Users aria-hidden="true" size={17} />
          </span>
          <span>
            <small>Student records</small>
            <strong>{scopedStudents.length}</strong>
          </span>
        </div>
        <div>
          <span className="student-summary-icon student-summary-icon--green">
            <GraduationCap aria-hidden="true" size={17} />
          </span>
          <span>
            <small>Active learners</small>
            <strong>
              {
                scopedStudents.filter((student) => student.status === "active")
                  .length
              }
            </strong>
          </span>
        </div>
        <div className="student-directory-summary-note">
          Records are scoped to the active school. Names and admission numbers
          are not global identifiers.
        </div>
      </div>

      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Students</h3>
            <p>
              Showing {filtered.length} of {scopedStudents.length} student
              records
            </p>
          </div>
          <label className="student-search-field student-directory-search">
            <Search aria-hidden="true" size={16} />
            <span className="sr-only">Search students</span>
            <input
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={
                role === "teacher"
                  ? "Name or admission number"
                  : "Name, admission number or phone"
              }
              value={query}
            />
          </label>
        </div>
        <div className="student-filter-row">
          <select
            aria-label="Filter students by class"
            onChange={(event) => {
              setClassFilter(event.target.value);
              setPage(1);
            }}
            value={classFilter}
          >
            <option value="all">All classes</option>
            {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
              <option key={schoolClass.id} value={schoolClass.id}>
                {schoolClass.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter students by gender"
            onChange={(event) => {
              setGenderFilter(event.target.value);
              setPage(1);
            }}
            value={genderFilter}
          >
            <option value="all">All genders</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          <select
            aria-label="Filter students by level"
            onChange={(event) => {
              setLevelFilter(event.target.value);
              setPage(1);
            }}
            value={levelFilter}
          >
            <option value="all">All levels</option>
            <option value="KG">KG</option>
            <option value="Primary">Primary</option>
            <option value="JHS">JHS</option>
          </select>
          <select
            aria-label="Filter students by academic year"
            onChange={(event) => {
              setYearFilter(event.target.value);
              setPage(1);
            }}
            value={yearFilter}
          >
            <option value="all">All years</option>
            <option value="2026/27">2026/27</option>
            <option value="2027/28">2027/28</option>
          </select>
          <select
            aria-label="Filter students by status"
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="pending_placement">Awaiting placement</option>
            <option value="transferred">Transferred</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
          <button
            className="student-reset-filters"
            onClick={resetFilters}
            type="button"
          >
            <FilterX aria-hidden="true" size={15} /> Reset
          </button>
        </div>

        {selectedIds.length > 0 && canManage && (
          <div className="student-bulk-toolbar">
            <strong>{selectedIds.length} selected</strong>
            <button onClick={() => exportSelected("csv")} type="button">
              Export CSV
            </button>
            <button onClick={() => exportSelected("xlsx")} type="button">
              Export Excel
            </button>
            <button onClick={() => setShowPlacement(true)} type="button">
              Assign class
            </button>
            <button onClick={printSelected} type="button">
              Print selected
            </button>
            <button
              className="student-bulk-clear"
              onClick={() => setSelectedIds([])}
              type="button"
            >
              Clear selection
            </button>
          </div>
        )}
        {feedback && <FeedbackMessage tone="info">{feedback}</FeedbackMessage>}

        {pagedStudents.length ? (
          <StudentDataTable className="student-directory-table">
            <thead>
              <tr>
                {canManage && (
                  <th>
                    <input
                      aria-label="Select all students on this page"
                      checked={pageSelected}
                      onChange={togglePage}
                      type="checkbox"
                    />
                  </th>
                )}
                <th>Student</th>
                <th>
                  <button
                    className="student-sort-button"
                    onClick={() => toggleSort("admission")}
                    type="button"
                  >
                    Admission number{" "}
                    <ArrowUpDown aria-hidden="true" size={13} />
                  </button>
                </th>
                <th>Class</th>
                <th>Gender</th>
                {role !== "teacher" && <th>Guardian contact</th>}
                <th>
                  <button
                    className="student-sort-button"
                    onClick={() => toggleSort("date")}
                    type="button"
                  >
                    Admission date <ArrowUpDown aria-hidden="true" size={13} />
                  </button>
                </th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedStudents.map((student) => {
                const guardian = student.guardians.find(
                  (item) => item.isPrimary,
                );
                return (
                  <tr key={student.id}>
                    {canManage && (
                      <td>
                        <input
                          aria-label={`Select ${studentName(student)}`}
                          checked={selectedIds.includes(student.id)}
                          onChange={() => toggleStudent(student.id)}
                          type="checkbox"
                        />
                      </td>
                    )}
                    <td>
                      <div className="student-directory-person">
                        <StudentAvatar
                          firstName={student.firstName}
                          surname={student.surname}
                        />
                        <span>
                          <strong>{studentName(student)}</strong>
                          <small>
                            {student.level} · {student.academicYear}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <strong className="student-reference">
                        {student.admissionNumber}
                      </strong>
                    </td>
                    <td>{student.className}</td>
                    <td>{student.gender}</td>
                    {role !== "teacher" && (
                      <td>
                        <strong>{guardian?.fullName ?? "Not provided"}</strong>
                        <small className="table-cell-secondary">
                          {guardian?.phone ?? "No contact"}
                        </small>
                      </td>
                    )}
                    <td>{student.admissionDate}</td>
                    <td>
                      <StudentStatusBadge status={student.status} />
                    </td>
                    <td>
                      <button
                        className="student-table-action"
                        onClick={() => setProfileId(student.id)}
                        type="button"
                      >
                        View <ChevronRight aria-hidden="true" size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </StudentDataTable>
        ) : (
          <StudentEmptyState
            action={
              canManage ? (
                <StudentButton
                  onClick={() => setShowRegistration(true)}
                  type="button"
                >
                  Register student
                </StudentButton>
              ) : undefined
            }
            description="Adjust filters or search by name, admission number, or guardian phone."
            title="No student records found"
          />
        )}
        <div className="student-table-pagination">
          <span>
            {filtered.length
              ? `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length}`
              : "No results"}
          </span>
          <div>
            <button
              aria-label="Previous page"
              disabled={safePage <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={16} />
            </button>
            <span>
              Page {safePage} of {pageCount}
            </span>
            <button
              aria-label="Next page"
              disabled={safePage >= pageCount}
              onClick={() =>
                setPage((current) => Math.min(pageCount, current + 1))
              }
              type="button"
            >
              <ChevronRight aria-hidden="true" size={16} />
            </button>
          </div>
        </div>
      </section>

      {showRegistration && (
        <StudentRegistrationForm
          schoolId={schoolId}
          onClose={() => setShowRegistration(false)}
          onRegistered={(student) => {
            setShowRegistration(false);
            setProfileId(student.id);
          }}
        />
      )}
      {showPlacement && (
        <StudentModal
          description="Placement is recorded with an effective academic year and term."
          onClose={() => {
            setShowPlacement(false);
            setPlacementError("");
          }}
          title={`Assign ${selectedStudents.length} students`}
        >
          <div className="student-form-grid">
            <StudentField
              label="Class and stream"
              name="bulk-placement-class"
              required
            >
              <select
                id="bulk-placement-class"
                onChange={(event) => setPlacementClass(event.target.value)}
                value={placementClass}
              >
                <option value="">Select class</option>
                {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.id}>
                    {schoolClass.name} · capacity {schoolClass.capacity}
                  </option>
                ))}
              </select>
            </StudentField>
            <StudentField label="Academic year" name="bulk-placement-year">
              <input
                id="bulk-placement-year"
                readOnly
                value={CURRENT_ACADEMIC_YEAR}
              />
            </StudentField>
            <StudentField label="Term" name="bulk-placement-term">
              <input
                id="bulk-placement-term"
                readOnly
                value={CURRENT_ADMISSION_TERM}
              />
            </StudentField>
          </div>
          {placementError && (
            <FeedbackMessage tone="error">{placementError}</FeedbackMessage>
          )}
          <div className="student-modal-actions">
            <StudentButton
              onClick={() => setShowPlacement(false)}
              type="button"
              variant="secondary"
            >
              Cancel
            </StudentButton>
            <StudentButton onClick={applyBulkPlacement} type="button">
              Assign selected
            </StudentButton>
          </div>
        </StudentModal>
      )}
    </div>
  );
}

function RegistrationGuardian({
  guardian,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  guardian: StudentGuardian;
  index: number;
  onChange: (update: Partial<StudentGuardian>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <article className="guardian-form-card">
      <div className="guardian-form-heading">
        <strong>Guardian {index + 1}</strong>
        {guardian.isPrimary && (
          <span className="guardian-primary-tag">Primary</span>
        )}
        {canRemove && (
          <button
            aria-label={`Remove guardian ${index + 1}`}
            className="student-icon-button"
            onClick={onRemove}
            type="button"
          >
            ×
          </button>
        )}
      </div>
      <div className="student-form-grid">
        <StudentField
          label="Full name"
          name={`direct-guardian-name-${index}`}
          required
        >
          <input
            id={`direct-guardian-name-${index}`}
            onChange={(event) => onChange({ fullName: event.target.value })}
            value={guardian.fullName}
          />
        </StudentField>
        <StudentField
          label="Relationship"
          name={`direct-guardian-relation-${index}`}
          required
        >
          <input
            id={`direct-guardian-relation-${index}`}
            onChange={(event) => onChange({ relationship: event.target.value })}
            placeholder="Parent, aunt, guardian..."
            value={guardian.relationship}
          />
        </StudentField>
        <StudentField
          label="Phone number"
          name={`direct-guardian-phone-${index}`}
          required
        >
          <input
            id={`direct-guardian-phone-${index}`}
            onChange={(event) => onChange({ phone: event.target.value })}
            type="tel"
            value={guardian.phone}
          />
        </StudentField>
        <StudentField
          label="Email address"
          name={`direct-guardian-email-${index}`}
        >
          <input
            id={`direct-guardian-email-${index}`}
            onChange={(event) => onChange({ email: event.target.value })}
            type="email"
            value={guardian.email}
          />
        </StudentField>
        <StudentField
          label="Occupation"
          name={`direct-guardian-occupation-${index}`}
        >
          <input
            id={`direct-guardian-occupation-${index}`}
            onChange={(event) => onChange({ occupation: event.target.value })}
            value={guardian.occupation}
          />
        </StudentField>
        <StudentField
          label="Residential address"
          name={`direct-guardian-address-${index}`}
        >
          <input
            id={`direct-guardian-address-${index}`}
            onChange={(event) => onChange({ address: event.target.value })}
            value={guardian.address}
          />
        </StudentField>
        <label className="student-check-option">
          <input
            checked={guardian.isEmergencyContact}
            onChange={(event) =>
              onChange({ isEmergencyContact: event.target.checked })
            }
            type="checkbox"
          />
          <span>Emergency contact</span>
        </label>
      </div>
    </article>
  );
}

function StudentRegistrationForm({
  schoolId,
  onClose,
  onRegistered,
}: {
  schoolId: string;
  onClose: () => void;
  onRegistered: (student: StudentRecord) => void;
}) {
  const { admissionNumberSettings, students, registerStudent } =
    useStudentManagement();
  const setting = admissionNumberSettings.find(
    (item) => item.schoolId === schoolId,
  ) ?? {
    schoolId,
    schoolCode: "SCH",
    format: DEFAULT_ADMISSION_NUMBER_FORMAT,
  };
  const [applicant, setApplicant] = useState<ApplicantInformation>({
    firstName: "",
    middleName: "",
    surname: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Ghanaian",
    address: "",
    previousSchool: "",
    previousClass: "",
    proposedClassId: "",
    academicYear: CURRENT_ACADEMIC_YEAR,
    admissionTerm: CURRENT_ADMISSION_TERM,
    guardians: [
      {
        id: `guardian-${Date.now()}`,
        fullName: "",
        relationship: "",
        phone: "",
        email: "",
        address: "",
        occupation: "",
        isPrimary: true,
        isEmergencyContact: true,
      },
    ],
    documents: [],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const usedNumbers = students
    .filter((student) => student.schoolId === schoolId)
    .map((student) => student.admissionNumber);
  const sampleNumber = createAdmissionNumber(
    setting,
    applicant.academicYear,
    usedNumbers,
  );

  function update<K extends keyof ApplicantInformation>(
    key: K,
    value: ApplicantInformation[K],
  ) {
    setApplicant((current) => ({ ...current, [key]: value }));
  }

  function updateGuardian(index: number, patch: Partial<StudentGuardian>) {
    update(
      "guardians",
      applicant.guardians.map((guardian, currentIndex) =>
        currentIndex === index ? { ...guardian, ...patch } : guardian,
      ),
    );
  }

  function addDocuments(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const invalid = files.find(
      (file) =>
        !/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 10 * 1024 * 1024,
    );
    if (invalid) {
      setError("Choose PDF, JPG or PNG documents up to 10 MB.");
      event.target.value = "";
      return;
    }
    const documents: StudentDocument[] = files.map((file) => ({
      ...createDocument(file.name, "Other"),
      objectUrl: URL.createObjectURL(file),
    }));
    update("documents", [...applicant.documents, ...documents]);
    event.target.value = "";
    setError("");
  }

  function submit() {
    const guardian = applicant.guardians.find((item) => item.isPrimary);
    if (!applicant.firstName.trim() || !applicant.surname.trim()) {
      setError("Enter the student's first name and surname.");
      return;
    }
    if (
      !applicant.dateOfBirth ||
      !applicant.gender ||
      !applicant.address.trim()
    ) {
      setError("Complete the student's date of birth, gender, and address.");
      return;
    }
    if (!guardian?.fullName.trim() || !guardian.relationship.trim()) {
      setError("Add a primary guardian name and relationship.");
      return;
    }
    if (!/^(?:\+?233|0)\d{9}$/.test(guardian.phone.replace(/[\s-]/g, ""))) {
      setError("Enter a valid Ghanaian guardian phone number.");
      return;
    }
    if (applicant.proposedClassId) {
      const selectedClass = BASIC_SCHOOL_CLASSES.find(
        (item) => item.id === applicant.proposedClassId,
      );
      if (!selectedClass) {
        setError("Choose a valid class or leave placement pending.");
        return;
      }
    }
    setSaving(true);
    try {
      const student = registerStudent({
        schoolId,
        applicant,
      });
      onRegistered(student);
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : "The student record could not be saved.",
      );
      setSaving(false);
    }
  }

  return (
    <StudentModal
      description="Direct enrolment for records that do not require an admission application."
      onClose={onClose}
      size="wide"
      title="Register a student"
    >
      <div className="student-number-preview">
        <span>
          <GraduationCap aria-hidden="true" size={17} />
        </span>
        <div>
          <small>Next admission number preview</small>
          <strong>{sampleNumber}</strong>
        </div>
        <small>Uniqueness is checked within this school when saved.</small>
      </div>
      <div className="student-form-section">
        <div className="student-form-intro">
          <span className="student-form-step-icon">
            <UserPlus aria-hidden="true" size={19} />
          </span>
          <div>
            <h3>Student biodata and placement</h3>
            <p>Fields marked with an asterisk are required.</p>
          </div>
        </div>
        <div className="student-form-grid">
          <StudentField label="First name" name="direct-first-name" required>
            <input
              id="direct-first-name"
              onChange={(event) => update("firstName", event.target.value)}
              value={applicant.firstName}
            />
          </StudentField>
          <StudentField label="Middle name" name="direct-middle-name">
            <input
              id="direct-middle-name"
              onChange={(event) => update("middleName", event.target.value)}
              value={applicant.middleName}
            />
          </StudentField>
          <StudentField label="Surname" name="direct-surname" required>
            <input
              id="direct-surname"
              onChange={(event) => update("surname", event.target.value)}
              value={applicant.surname}
            />
          </StudentField>
          <StudentField label="Date of birth" name="direct-dob" required>
            <input
              id="direct-dob"
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => update("dateOfBirth", event.target.value)}
              type="date"
              value={applicant.dateOfBirth}
            />
          </StudentField>
          <StudentField label="Gender" name="direct-gender" required>
            <select
              id="direct-gender"
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "Female" ||
                  value === "Male" ||
                  value === "Prefer not to say" ||
                  value === ""
                )
                  update("gender", value as Gender | "");
              }}
              value={applicant.gender}
            >
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </StudentField>
          <StudentField label="Nationality" name="direct-nationality">
            <input
              id="direct-nationality"
              onChange={(event) => update("nationality", event.target.value)}
              value={applicant.nationality}
            />
          </StudentField>
          <StudentField
            label="Residential address"
            name="direct-address"
            required
          >
            <textarea
              id="direct-address"
              onChange={(event) => update("address", event.target.value)}
              rows={2}
              value={applicant.address}
            />
          </StudentField>
          <StudentField label="Academic year" name="direct-year" required>
            <select
              id="direct-year"
              onChange={(event) => update("academicYear", event.target.value)}
              value={applicant.academicYear}
            >
              <option value="2026/27">2026/27</option>
              <option value="2027/28">2027/28</option>
              <option value="2028/29">2028/29</option>
            </select>
          </StudentField>
          <StudentField label="Admission term" name="direct-term" required>
            <select
              id="direct-term"
              onChange={(event) =>
                update("admissionTerm", event.target.value as AdmissionTerm)
              }
              value={applicant.admissionTerm}
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </StudentField>
          <StudentField
            label="Class placement"
            name="direct-class"
            hint="Leave unassigned to complete placement later."
          >
            <select
              id="direct-class"
              onChange={(event) =>
                update("proposedClassId", event.target.value)
              }
              value={applicant.proposedClassId}
            >
              <option value="">Awaiting placement</option>
              {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {schoolClass.name}
                </option>
              ))}
            </select>
          </StudentField>
          <StudentField label="Previous school" name="direct-previous-school">
            <input
              id="direct-previous-school"
              onChange={(event) => update("previousSchool", event.target.value)}
              value={applicant.previousSchool}
            />
          </StudentField>
          <StudentField label="Previous class" name="direct-previous-class">
            <input
              id="direct-previous-class"
              onChange={(event) => update("previousClass", event.target.value)}
              value={applicant.previousClass}
            />
          </StudentField>
        </div>
      </div>
      <div className="student-form-section">
        <div className="student-form-intro">
          <span className="student-form-step-icon">
            <Users aria-hidden="true" size={19} />
          </span>
          <div>
            <h3>Parents and guardians</h3>
            <p>Store primary and emergency contact information.</p>
          </div>
        </div>
        <div className="guardian-form-list">
          {applicant.guardians.map((guardian, index) => (
            <RegistrationGuardian
              canRemove={applicant.guardians.length > 1}
              guardian={guardian}
              index={index}
              key={guardian.id}
              onChange={(patch) => updateGuardian(index, patch)}
              onRemove={() =>
                update(
                  "guardians",
                  applicant.guardians.filter(
                    (_, itemIndex) => itemIndex !== index,
                  ),
                )
              }
            />
          ))}
        </div>
        <button
          className="student-add-guardian"
          onClick={() =>
            update("guardians", [
              ...applicant.guardians,
              {
                id: `guardian-${Date.now()}`,
                fullName: "",
                relationship: "",
                phone: "",
                email: "",
                address: "",
                occupation: "",
                isPrimary: false,
                isEmergencyContact: false,
              },
            ])
          }
          type="button"
        >
          <UserPlus aria-hidden="true" size={15} /> Add another guardian
        </button>
      </div>
      <div className="student-form-section">
        <div className="student-form-intro">
          <span className="student-form-step-icon">
            <FilePlus2 aria-hidden="true" size={19} />
          </span>
          <div>
            <h3>Supporting documents</h3>
            <p>
              PDF, JPG or PNG up to 10 MB; files remain in browser memory only.
            </p>
          </div>
        </div>
        <label className="student-upload-card student-upload-card--compact">
          <span className="student-upload-icon">
            <FilePlus2 aria-hidden="true" size={18} />
          </span>
          <strong>Add student documents</strong>
          <small>Select one or more files</small>
          <input
            accept=".pdf,.jpg,.jpeg,.png"
            aria-label="Add student documents"
            multiple
            onChange={addDocuments}
            type="file"
          />
        </label>
        {applicant.documents.map((document) => (
          <p className="student-document-summary" key={document.id}>
            {document.category} · {document.name}
          </p>
        ))}
      </div>
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      <div className="student-document-security-note">
        <FilePlus2 aria-hidden="true" size={15} /> This demonstration does not
        upload documents to secure storage.
      </div>
      <div className="student-modal-actions">
        <StudentButton onClick={onClose} type="button" variant="secondary">
          Cancel
        </StudentButton>
        <StudentButton disabled={saving} onClick={submit} type="button">
          {saving ? "Registering…" : "Create student record"}
        </StudentButton>
      </div>
    </StudentModal>
  );
}
