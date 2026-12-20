"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  Check,
  ChevronRight,
  FileCheck2,
  FilePlus2,
  Info,
  Plus,
  Trash2,
  UserRoundCheck,
} from "lucide-react";
import {
  BASIC_SCHOOL_CLASSES,
  CURRENT_ACADEMIC_YEAR,
  CURRENT_ADMISSION_TERM,
  type AdmissionApplication,
  type AdmissionTerm,
  type ApplicantInformation,
  type DocumentCategory,
  type StudentDocument,
  type StudentManagementSection,
  type StudentGuardian,
} from "./student-management-model";
import {
  createDocument,
  getApplicantCompleteness,
  useStudentManagement,
} from "./student-management-store";
import {
  AdmissionStatusBadge,
  FeedbackMessage,
  StudentButton,
  StudentDataTable,
  StudentEmptyState,
  StudentField,
  StudentModal,
  StudentPageHeading,
} from "./student-management-ui";

const formSteps = [
  { title: "Student", detail: "Learner information" },
  { title: "Guardian", detail: "Family contacts" },
  { title: "Documents", detail: "Supporting files" },
  { title: "Review", detail: "Confirm details" },
];

const emptyGuardian = (): StudentGuardian => ({
  id: `guardian-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  fullName: "",
  relationship: "",
  phone: "",
  email: "",
  address: "",
  occupation: "",
  isPrimary: true,
  isEmergencyContact: true,
});

function emptyApplicant(): ApplicantInformation {
  return {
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
    guardians: [emptyGuardian()],
    documents: [],
  };
}

function inputError(
  applicant: ApplicantInformation,
  step: number,
  guardianIndex = 0,
) {
  if (step === 0) {
    if (!applicant.firstName.trim()) return "Enter the student's first name.";
    if (!applicant.surname.trim()) return "Enter the student's surname.";
    if (!applicant.dateOfBirth) return "Enter the date of birth.";
    if (!applicant.gender) return "Select a gender.";
    if (!applicant.address.trim()) return "Enter the residential address.";
    if (!applicant.proposedClassId) return "Select a proposed class.";
    if (!applicant.academicYear) return "Select an academic year.";
    return "";
  }
  if (step === 1) {
    const guardian = applicant.guardians[guardianIndex];
    if (!guardian) return "Add at least one guardian.";
    if (!guardian.fullName.trim()) return "Enter the guardian's full name.";
    if (!guardian.relationship.trim()) return "Enter the relationship.";
    if (!guardian.phone.trim()) return "Enter a guardian phone number.";
    if (!/^(?:\+?233|0)\d{9}$/.test(guardian.phone.replace(/[\s-]/g, ""))) {
      return "Use a Ghanaian phone number, for example +233 24 123 4567.";
    }
    return "";
  }
  return "";
}

function getClassName(classId: string) {
  return BASIC_SCHOOL_CLASSES.find((schoolClass) => schoolClass.id === classId)
    ?.name;
}

function updateGuardian(
  guardians: StudentGuardian[],
  index: number,
  update: Partial<StudentGuardian>,
) {
  return guardians.map((guardian, guardianIndex) =>
    guardianIndex === index ? { ...guardian, ...update } : guardian,
  );
}

export function StudentAdmissions({
  schoolId,
  canManage,
  canReview,
  onOpen,
}: {
  schoolId: string;
  canManage: boolean;
  canReview: boolean;
  onOpen: (section: StudentManagementSection) => void;
}) {
  const { applications } = useStudentManagement();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [termFilter, setTermFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const [formApplication, setFormApplication] =
    useState<AdmissionApplication>();
  const [showForm, setShowForm] = useState(false);

  const filteredApplications = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return applications
      .filter((application) => application.schoolId === schoolId)
      .filter((application) =>
        statusFilter === "all" ? true : application.status === statusFilter,
      )
      .filter((application) =>
        classFilter === "all"
          ? true
          : application.applicant.proposedClassId === classFilter,
      )
      .filter((application) =>
        yearFilter === "all"
          ? true
          : application.applicant.academicYear === yearFilter,
      )
      .filter((application) =>
        termFilter === "all"
          ? true
          : application.applicant.admissionTerm === termFilter,
      )
      .filter((application) =>
        dateFilter ? application.createdAt === dateFilter : true,
      )
      .filter((application) => {
        if (!term) return true;
        const guardian = application.applicant.guardians.find(
          (item) => item.isPrimary,
        );
        return [
          application.reference,
          application.applicant.firstName,
          application.applicant.middleName,
          application.applicant.surname,
          guardian?.phone,
        ]
          .filter(Boolean)
          .some((value) => value!.toLocaleLowerCase().includes(term));
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [
    applications,
    classFilter,
    dateFilter,
    schoolId,
    search,
    statusFilter,
    termFilter,
    yearFilter,
  ]);
  const selectedApplication = applications.find(
    (application) => application.id === selectedId,
  );

  function startNewApplication() {
    setFormApplication(undefined);
    setShowForm(true);
  }

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="Receive, review, and follow each learner application through to enrolment."
        title="Admissions"
        action={
          canManage ? (
            <StudentButton
              icon="right"
              onClick={startNewApplication}
              type="button"
            >
              New application
            </StudentButton>
          ) : undefined
        }
      />

      <div className="student-inline-metrics">
        {[
          [
            "All applications",
            applications.filter((item) => item.schoolId === schoolId).length,
          ],
          [
            "Needs review",
            applications.filter(
              (item) =>
                item.schoolId === schoolId &&
                ["submitted", "under_review"].includes(item.status),
            ).length,
          ],
          [
            "Approved",
            applications.filter(
              (item) =>
                item.schoolId === schoolId && item.status === "approved",
            ).length,
          ],
          [
            "Enrolled",
            applications.filter(
              (item) =>
                item.schoolId === schoolId && item.status === "enrolled",
            ).length,
          ],
        ].map(([label, count]) => (
          <div className="student-inline-metric" key={label}>
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <section className="student-table-card">
        <div className="student-table-toolbar">
          <div>
            <h3>Admission applications</h3>
            <p>
              {filteredApplications.length} application
              {filteredApplications.length === 1 ? "" : "s"} in this view
            </p>
          </div>
          <label className="student-search-field">
            <span className="sr-only">Search applications</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, reference or phone"
              value={search}
            />
          </label>
        </div>
        <div className="student-filter-row">
          <select
            aria-label="Filter by status"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="waitlisted">Waitlisted</option>
            <option value="enrolled">Enrolled</option>
          </select>
          <select
            aria-label="Filter by class"
            onChange={(event) => setClassFilter(event.target.value)}
            value={classFilter}
          >
            <option value="all">All proposed classes</option>
            {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
              <option key={schoolClass.id} value={schoolClass.id}>
                {schoolClass.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by academic year"
            onChange={(event) => setYearFilter(event.target.value)}
            value={yearFilter}
          >
            <option value="all">All academic years</option>
            <option value="2026/27">2026/27</option>
            <option value="2027/28">2027/28</option>
          </select>
          <select
            aria-label="Filter by admission term"
            onChange={(event) => setTermFilter(event.target.value)}
            value={termFilter}
          >
            <option value="all">All terms</option>
            <option value="Term 1">Term 1</option>
            <option value="Term 2">Term 2</option>
            <option value="Term 3">Term 3</option>
          </select>
          <label className="student-date-filter">
            <span className="sr-only">Filter by application date</span>
            <input
              aria-label="Filter by application date"
              onChange={(event) => setDateFilter(event.target.value)}
              type="date"
              value={dateFilter}
            />
          </label>
        </div>

        {filteredApplications.length ? (
          <StudentDataTable>
            <thead>
              <tr>
                <th>Application</th>
                <th>Applicant</th>
                <th>Proposed class</th>
                <th>Previous school</th>
                <th>Guardian contact</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((application) => {
                const guardian = application.applicant.guardians.find(
                  (item) => item.isPrimary,
                );
                return (
                  <tr key={application.id}>
                    <td>
                      <strong className="student-reference">
                        {application.reference}
                      </strong>
                      <small>
                        {application.applicant.admissionTerm} ·{" "}
                        {application.applicant.academicYear}
                      </small>
                    </td>
                    <td>
                      <strong>
                        {application.applicant.firstName}{" "}
                        {application.applicant.surname}
                      </strong>
                      <small>
                        {application.applicant.gender || "Gender not set"}
                      </small>
                    </td>
                    <td>
                      {getClassName(application.applicant.proposedClassId) ??
                        "Not selected"}
                    </td>
                    <td>{application.applicant.previousSchool || "—"}</td>
                    <td>
                      <strong>{guardian?.fullName ?? "Not provided"}</strong>
                      <small>{guardian?.phone ?? "No contact"}</small>
                    </td>
                    <td>{application.createdAt}</td>
                    <td>
                      <AdmissionStatusBadge status={application.status} />
                    </td>
                    <td>
                      <button
                        aria-label={`Review ${application.reference}`}
                        className="student-table-action"
                        onClick={() => setSelectedId(application.id)}
                        type="button"
                      >
                        Review <ChevronRight aria-hidden="true" size={14} />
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
                <StudentButton onClick={startNewApplication} type="button">
                  Create an application
                </StudentButton>
              ) : undefined
            }
            description="Try another search or filter, or start a new application."
            title="No applications match"
          />
        )}
      </section>

      {showForm && (
        <AdmissionApplicationForm
          application={formApplication}
          schoolId={schoolId}
          onClose={() => {
            setShowForm(false);
            setFormApplication(undefined);
          }}
          onOpenDirectory={() => {
            setShowForm(false);
            setFormApplication(undefined);
            onOpen("directory");
          }}
        />
      )}
      {selectedApplication && (
        <AdmissionReviewDialog
          application={selectedApplication}
          canManage={canManage}
          canReview={canReview}
          schoolId={schoolId}
          onClose={() => setSelectedId(undefined)}
          onEdit={() => {
            setFormApplication(selectedApplication);
            setSelectedId(undefined);
            setShowForm(true);
          }}
          onOpenDirectory={() => {
            setSelectedId(undefined);
            onOpen("directory");
          }}
        />
      )}
    </div>
  );
}

function AdmissionApplicationForm({
  schoolId,
  application,
  onClose,
  onOpenDirectory,
}: {
  schoolId: string;
  application?: AdmissionApplication;
  onClose: () => void;
  onOpenDirectory: () => void;
}) {
  const { createApplication, updateApplication, cancelApplication } =
    useStudentManagement();
  const [step, setStep] = useState(0);
  const [applicant, setApplicant] = useState<ApplicantInformation>(
    application?.applicant ?? emptyApplicant(),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedApplication, setSavedApplication] =
    useState<AdmissionApplication>();

  function update<K extends keyof ApplicantInformation>(
    key: K,
    value: ApplicantInformation[K],
  ) {
    setApplicant((current) => ({ ...current, [key]: value }));
  }

  function nextStep() {
    const guardianIndex =
      step === 1
        ? applicant.guardians.findIndex((guardian, index) =>
            Boolean(inputError(applicant, step, index)),
          )
        : 0;
    const validation = inputError(
      applicant,
      step,
      guardianIndex < 0 ? 0 : guardianIndex,
    );
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, formSteps.length - 1));
  }

  function save(status: "draft" | "submitted") {
    setError("");
    if (status === "submitted") {
      const studentError = inputError(applicant, 0);
      const guardianIndex = applicant.guardians.findIndex((_, index) =>
        Boolean(inputError(applicant, 1, index)),
      );
      const guardianError =
        guardianIndex < 0 ? "" : inputError(applicant, 1, guardianIndex);
      if (studentError || guardianError) {
        setError(studentError || guardianError);
        setStep(studentError ? 0 : 1);
        return;
      }
    }
    setBusy(true);
    try {
      if (application) {
        updateApplication(schoolId, application.id, {
          applicant,
          status:
            application.status === "approved" ||
            application.status === "enrolled"
              ? application.status
              : status,
        });
        setSavedApplication({
          ...application,
          applicant,
          status:
            application.status === "approved" ||
            application.status === "enrolled"
              ? application.status
              : status,
        });
      } else {
        setSavedApplication(createApplication(schoolId, applicant, status));
      }
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "The application could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }

  function cancel() {
    if (application) cancelApplication(schoolId, application.id);
    onClose();
  }

  function addDocumentFiles(
    event: ChangeEvent<HTMLInputElement>,
    category: DocumentCategory,
  ) {
    const files = Array.from(event.target.files ?? []);
    const allowed = /\.(pdf|jpe?g|png)$/i;
    const invalid = files.find(
      (file) => !allowed.test(file.name) || file.size > 10 * 1024 * 1024,
    );
    if (invalid) {
      setError("Choose a PDF, JPG or PNG file no larger than 10 MB.");
      event.target.value = "";
      return;
    }
    const documents: StudentDocument[] = files.map((file) => ({
      ...createDocument(file.name, category),
      objectUrl: URL.createObjectURL(file),
    }));
    update("documents", [...applicant.documents, ...documents]);
    setError("");
    event.target.value = "";
  }

  if (savedApplication) {
    return (
      <StudentModal
        description="The application has been saved in this demonstration session."
        onClose={onClose}
        title={
          savedApplication.status === "draft"
            ? "Draft saved"
            : "Application submitted"
        }
      >
        <div className="student-success-panel">
          <span>
            <Check aria-hidden="true" size={19} />
          </span>
          <p>
            Reference <strong>{savedApplication.reference}</strong> is now{" "}
            {savedApplication.status === "draft" ? "a draft" : "submitted"}.
          </p>
          <div className="student-modal-actions">
            <StudentButton onClick={onClose} type="button" variant="secondary">
              Close
            </StudentButton>
            <StudentButton onClick={onOpenDirectory} type="button">
              View students
            </StudentButton>
          </div>
        </div>
      </StudentModal>
    );
  }

  return (
    <StudentModal
      description="Collect the learner's details and supporting documents in four short steps."
      onClose={onClose}
      size="wide"
      title={
        application
          ? `Edit ${application.reference}`
          : "New admission application"
      }
    >
      <div className="admission-stepper" aria-label="Application steps">
        {formSteps.map((item, index) => (
          <button
            aria-current={index === step ? "step" : undefined}
            className={`admission-step${index === step ? " is-active" : ""}${index < step ? " is-complete" : ""}`}
            key={item.title}
            onClick={() => {
              if (index < step) setStep(index);
            }}
            type="button"
          >
            <span>
              {index < step ? (
                <Check aria-hidden="true" size={14} />
              ) : (
                index + 1
              )}
            </span>
            <span>
              <strong>{item.title}</strong>
              <small>{item.detail}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="admission-form-content">
        {step === 0 && (
          <section className="student-form-section">
            <div className="student-form-intro">
              <span className="student-form-step-icon">
                <UserRoundCheck aria-hidden="true" size={19} />
              </span>
              <div>
                <h3>Student information</h3>
                <p>Enter the learner's legal details and intended placement.</p>
              </div>
            </div>
            <div className="student-form-grid">
              <StudentField
                label="First name"
                name="applicant-first-name"
                required
              >
                <input
                  id="applicant-first-name"
                  onChange={(event) => update("firstName", event.target.value)}
                  value={applicant.firstName}
                />
              </StudentField>
              <StudentField label="Middle name" name="applicant-middle-name">
                <input
                  id="applicant-middle-name"
                  onChange={(event) => update("middleName", event.target.value)}
                  value={applicant.middleName}
                />
              </StudentField>
              <StudentField label="Surname" name="applicant-surname" required>
                <input
                  id="applicant-surname"
                  onChange={(event) => update("surname", event.target.value)}
                  value={applicant.surname}
                />
              </StudentField>
              <StudentField label="Date of birth" name="applicant-dob" required>
                <input
                  id="applicant-dob"
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(event) =>
                    update("dateOfBirth", event.target.value)
                  }
                  type="date"
                  value={applicant.dateOfBirth}
                />
              </StudentField>
              <StudentField label="Gender" name="applicant-gender" required>
                <select
                  id="applicant-gender"
                  onChange={(event) => {
                    const value = event.target.value;
                    if (
                      value === "Female" ||
                      value === "Male" ||
                      value === "Prefer not to say" ||
                      value === ""
                    ) {
                      update("gender", value);
                    }
                  }}
                  value={applicant.gender}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </StudentField>
              <StudentField label="Nationality" name="applicant-nationality">
                <input
                  id="applicant-nationality"
                  onChange={(event) =>
                    update("nationality", event.target.value)
                  }
                  value={applicant.nationality}
                />
              </StudentField>
              <StudentField
                label="Residential address"
                name="applicant-address"
                required
              >
                <textarea
                  id="applicant-address"
                  onChange={(event) => update("address", event.target.value)}
                  rows={2}
                  value={applicant.address}
                />
              </StudentField>
              <StudentField
                label="Previous school"
                name="applicant-previous-school"
                hint="Leave blank for a first-time learner."
              >
                <input
                  id="applicant-previous-school"
                  onChange={(event) =>
                    update("previousSchool", event.target.value)
                  }
                  value={applicant.previousSchool}
                />
              </StudentField>
              <StudentField
                label="Previous class"
                name="applicant-previous-class"
              >
                <input
                  id="applicant-previous-class"
                  onChange={(event) =>
                    update("previousClass", event.target.value)
                  }
                  value={applicant.previousClass}
                />
              </StudentField>
              <StudentField
                label="Proposed class"
                name="applicant-class"
                required
              >
                <select
                  id="applicant-class"
                  onChange={(event) =>
                    update("proposedClassId", event.target.value)
                  }
                  value={applicant.proposedClassId}
                >
                  <option value="">Select class and stream</option>
                  {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                    <option key={schoolClass.id} value={schoolClass.id}>
                      {schoolClass.name}
                    </option>
                  ))}
                </select>
              </StudentField>
              <StudentField
                label="Academic year"
                name="applicant-academic-year"
                required
              >
                <select
                  id="applicant-academic-year"
                  onChange={(event) =>
                    update("academicYear", event.target.value)
                  }
                  value={applicant.academicYear}
                >
                  <option value="2026/27">2026/27</option>
                  <option value="2027/28">2027/28</option>
                  <option value="2028/29">2028/29</option>
                </select>
              </StudentField>
              <StudentField
                label="Admission term"
                name="applicant-admission-term"
                required
              >
                <select
                  id="applicant-admission-term"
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
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="student-form-section">
            <div className="student-form-intro">
              <span className="student-form-step-icon">
                <UserRoundCheck aria-hidden="true" size={19} />
              </span>
              <div>
                <h3>Parent and guardian details</h3>
                <p>
                  At least one primary guardian and a reachable Ghanaian phone
                  number are required.
                </p>
              </div>
            </div>
            <div className="guardian-form-list">
              {applicant.guardians.map((guardian, index) => (
                <article className="guardian-form-card" key={guardian.id}>
                  <div className="guardian-form-heading">
                    <div>
                      <strong>Guardian {index + 1}</strong>
                      {guardian.isPrimary && (
                        <span className="guardian-primary-tag">
                          Primary contact
                        </span>
                      )}
                    </div>
                    {applicant.guardians.length > 1 && (
                      <button
                        aria-label={`Remove guardian ${index + 1}`}
                        className="student-icon-button student-icon-button--danger"
                        onClick={() =>
                          update(
                            "guardians",
                            applicant.guardians.filter(
                              (_, guardianIndex) => guardianIndex !== index,
                            ),
                          )
                        }
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={15} />
                      </button>
                    )}
                  </div>
                  <div className="student-form-grid">
                    <StudentField
                      label="Full name"
                      name={`guardian-name-${index}`}
                      required
                    >
                      <input
                        id={`guardian-name-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              fullName: event.target.value,
                            }),
                          )
                        }
                        value={guardian.fullName}
                      />
                    </StudentField>
                    <StudentField
                      label="Relationship"
                      name={`guardian-relationship-${index}`}
                      required
                    >
                      <input
                        id={`guardian-relationship-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              relationship: event.target.value,
                            }),
                          )
                        }
                        placeholder="Parent, aunt, guardian..."
                        value={guardian.relationship}
                      />
                    </StudentField>
                    <StudentField
                      label="Phone number"
                      name={`guardian-phone-${index}`}
                      required
                      hint="Example: +233 24 123 4567"
                    >
                      <input
                        id={`guardian-phone-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              phone: event.target.value,
                            }),
                          )
                        }
                        type="tel"
                        value={guardian.phone}
                      />
                    </StudentField>
                    <StudentField
                      label="Email address"
                      name={`guardian-email-${index}`}
                    >
                      <input
                        id={`guardian-email-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              email: event.target.value,
                            }),
                          )
                        }
                        type="email"
                        value={guardian.email}
                      />
                    </StudentField>
                    <StudentField
                      label="Occupation"
                      name={`guardian-occupation-${index}`}
                    >
                      <input
                        id={`guardian-occupation-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              occupation: event.target.value,
                            }),
                          )
                        }
                        value={guardian.occupation}
                      />
                    </StudentField>
                    <StudentField
                      label="Residential address"
                      name={`guardian-address-${index}`}
                    >
                      <input
                        id={`guardian-address-${index}`}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              address: event.target.value,
                            }),
                          )
                        }
                        value={guardian.address}
                      />
                    </StudentField>
                    <label className="student-check-option">
                      <input
                        checked={guardian.isEmergencyContact}
                        onChange={(event) =>
                          update(
                            "guardians",
                            updateGuardian(applicant.guardians, index, {
                              isEmergencyContact: event.target.checked,
                            }),
                          )
                        }
                        type="checkbox"
                      />
                      <span>Use as emergency contact</span>
                    </label>
                  </div>
                </article>
              ))}
            </div>
            <StudentButton
              className="student-add-guardian"
              onClick={() =>
                update("guardians", [
                  ...applicant.guardians,
                  {
                    ...emptyGuardian(),
                    isPrimary: false,
                    isEmergencyContact: false,
                  },
                ])
              }
              type="button"
              variant="secondary"
            >
              <Plus aria-hidden="true" size={15} /> Add another guardian
            </StudentButton>
          </section>
        )}

        {step === 2 && (
          <section className="student-form-section">
            <div className="student-form-intro">
              <span className="student-form-step-icon">
                <FileCheck2 aria-hidden="true" size={19} />
              </span>
              <div>
                <h3>Supporting documents</h3>
                <p>
                  Select PDF, JPG, or PNG files up to 10 MB each. Files remain
                  in this browser session; secure storage is not connected.
                </p>
              </div>
            </div>
            <div className="student-document-upload-grid">
              {(
                [
                  "Birth certificate",
                  "Previous school report",
                  "Passport photograph",
                  "Transfer certificate",
                  "Other",
                ] as DocumentCategory[]
              ).map((category) => (
                <label className="student-upload-card" key={category}>
                  <span className="student-upload-icon">
                    <FilePlus2 aria-hidden="true" size={18} />
                  </span>
                  <strong>{category}</strong>
                  <small>Choose file · up to 10 MB</small>
                  <input
                    accept=".pdf,.jpg,.jpeg,.png"
                    aria-label={`Upload ${category}`}
                    onChange={(event) => addDocumentFiles(event, category)}
                    type="file"
                  />
                </label>
              ))}
            </div>
            {applicant.documents.length > 0 && (
              <div className="student-attached-files">
                {applicant.documents.map((document) => (
                  <div className="student-attached-file" key={document.id}>
                    <span>
                      <FileCheck2 aria-hidden="true" size={15} />
                    </span>
                    <div>
                      <strong>{document.name}</strong>
                      <small>
                        {document.category} · {document.status}
                      </small>
                    </div>
                    <button
                      aria-label={`Remove ${document.name}`}
                      className="student-icon-button student-icon-button--danger"
                      onClick={() =>
                        update(
                          "documents",
                          applicant.documents.filter(
                            (item) => item.id !== document.id,
                          ),
                        )
                      }
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {step === 3 && (
          <section className="student-form-section">
            <div className="student-form-intro">
              <span className="student-form-step-icon">
                <Check aria-hidden="true" size={19} />
              </span>
              <div>
                <h3>Review application</h3>
                <p>
                  Confirm the information before submitting. You can return to
                  any section to make changes.
                </p>
              </div>
            </div>
            <div className="admission-review-sections">
              <ReviewSection
                onEdit={() => setStep(0)}
                title="Student information"
              >
                <p>
                  <strong>
                    {[
                      applicant.firstName,
                      applicant.middleName,
                      applicant.surname,
                    ]
                      .filter(Boolean)
                      .join(" ") || "Name not provided"}
                  </strong>
                </p>
                <p>
                  {applicant.dateOfBirth || "Date of birth missing"} ·{" "}
                  {applicant.gender || "Gender not selected"} ·{" "}
                  {applicant.nationality}
                </p>
                <p>
                  {getClassName(applicant.proposedClassId) ??
                    "Class not selected"}{" "}
                  · {applicant.admissionTerm}, {applicant.academicYear}
                </p>
                <p>{applicant.address || "Address not provided"}</p>
                {applicant.previousSchool && (
                  <p>
                    Previously at {applicant.previousSchool}
                    {applicant.previousClass
                      ? ` · ${applicant.previousClass}`
                      : ""}
                  </p>
                )}
              </ReviewSection>
              <ReviewSection onEdit={() => setStep(1)} title="Guardians">
                {applicant.guardians.map((guardian) => (
                  <p key={guardian.id}>
                    <strong>{guardian.fullName || "Name not provided"}</strong>{" "}
                    · {guardian.relationship || "Relationship not set"} ·{" "}
                    {guardian.phone || "Phone not provided"}
                    {guardian.isPrimary ? " · Primary" : ""}
                  </p>
                ))}
              </ReviewSection>
              <ReviewSection onEdit={() => setStep(2)} title="Documents">
                {applicant.documents.length ? (
                  applicant.documents.map((document) => (
                    <p key={document.id}>
                      {document.category} · {document.name}
                    </p>
                  ))
                ) : (
                  <p>
                    No documents attached yet. You can submit now and request
                    documents during review.
                  </p>
                )}
              </ReviewSection>
            </div>
            {!getApplicantCompleteness(applicant) && (
              <FeedbackMessage tone="error">
                Required information is incomplete. Return to Student and
                Guardian to complete all required fields.
              </FeedbackMessage>
            )}
          </section>
        )}
      </div>

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {step === 2 && (
        <p className="student-document-security-note">
          <Info aria-hidden="true" size={15} /> The prototype keeps selected
          files in browser memory only. Do not upload sensitive real student
          documents.
        </p>
      )}
      <footer className="student-form-footer">
        <StudentButton onClick={cancel} type="button" variant="quiet">
          {application ? "Cancel application" : "Cancel"}
        </StudentButton>
        <div>
          {step > 0 && (
            <StudentButton
              icon="left"
              onClick={() => {
                setError("");
                setStep((current) => current - 1);
              }}
              type="button"
              variant="secondary"
            >
              Back
            </StudentButton>
          )}
          {step < 3 ? (
            <>
              <StudentButton icon="right" onClick={nextStep} type="button">
                Continue
              </StudentButton>
            </>
          ) : (
            <>
              <StudentButton
                disabled={busy}
                onClick={() => save("draft")}
                type="button"
                variant="secondary"
              >
                Save as draft
              </StudentButton>
              <StudentButton
                disabled={busy}
                icon="right"
                onClick={() => save("submitted")}
                type="button"
              >
                {busy ? "Saving…" : "Submit application"}
              </StudentButton>
            </>
          )}
        </div>
      </footer>
    </StudentModal>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="admission-review-card">
      <header>
        <h4>{title}</h4>
        <button onClick={onEdit} type="button">
          Edit
        </button>
      </header>
      <div>{children}</div>
    </section>
  );
}

function AdmissionReviewDialog({
  application,
  canManage,
  canReview,
  schoolId,
  onClose,
  onEdit,
  onOpenDirectory,
}: {
  application: AdmissionApplication;
  canManage: boolean;
  canReview: boolean;
  schoolId: string;
  onClose: () => void;
  onEdit: () => void;
  onOpenDirectory: () => void;
}) {
  const { reviewApplication, enrollApplication, cancelApplication } =
    useStudentManagement();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [showRejectReason, setShowRejectReason] = useState(false);
  const [enrolledNumber, setEnrolledNumber] = useState("");
  const applicant = application.applicant;
  const primaryGuardian = applicant.guardians.find(
    (guardian) => guardian.isPrimary,
  );
  const complete = getApplicantCompleteness(applicant);

  function applyStatus(
    status: "under_review" | "approved" | "rejected" | "waitlisted",
  ) {
    const result = reviewApplication(
      schoolId,
      application.id,
      status,
      status === "rejected" ? note : note.trim(),
    );
    if (!result.ok) {
      setMessage(result.message ?? "The application could not be updated.");
      return;
    }
    setMessage(`Application marked ${status.replaceAll("_", " ")}.`);
    setShowRejectReason(false);
    setNote("");
  }

  function convertToStudent() {
    let record: ReturnType<typeof enrollApplication>;
    try {
      record = enrollApplication(schoolId, application.id);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The approved application could not be enrolled.",
      );
      return;
    }
    if (!record) {
      setMessage(
        "This application must be approved and complete before enrolment.",
      );
      return;
    }
    setEnrolledNumber(record.admissionNumber);
  }

  if (enrolledNumber) {
    return (
      <StudentModal
        description="The approved application is now a student record."
        onClose={onClose}
        title="Student enrolled"
      >
        <div className="student-success-panel">
          <span>
            <Check aria-hidden="true" size={19} />
          </span>
          <p>
            Admission number <strong>{enrolledNumber}</strong> has been
            assigned.
          </p>
          <div className="student-modal-actions">
            <StudentButton onClick={onClose} type="button" variant="secondary">
              Close
            </StudentButton>
            <StudentButton onClick={onOpenDirectory} type="button">
              Open student directory
            </StudentButton>
          </div>
        </div>
      </StudentModal>
    );
  }

  return (
    <StudentModal
      description={`Application received ${application.createdAt} · ${application.reference}`}
      onClose={onClose}
      size="wide"
      title={`${applicant.firstName} ${applicant.surname}`}
    >
      <div className="admission-review-overview">
        <div>
          <span>Proposed class</span>
          <strong>
            {getClassName(applicant.proposedClassId) ?? "Not selected"}
          </strong>
        </div>
        <div>
          <span>Academic period</span>
          <strong>
            {applicant.admissionTerm} · {applicant.academicYear}
          </strong>
        </div>
        <div>
          <span>Application status</span>
          <AdmissionStatusBadge status={application.status} />
        </div>
        <div>
          <span>Application completeness</span>
          <strong>
            {complete
              ? "Required information complete"
              : "More information required"}
          </strong>
        </div>
      </div>
      <div className="admission-review-sections">
        <section className="admission-review-card">
          <header>
            <h4>Student details</h4>
            {canManage && application.status !== "enrolled" && (
              <button onClick={onEdit} type="button">
                Edit application
              </button>
            )}
          </header>
          <div>
            <p>
              <strong>
                {[applicant.firstName, applicant.middleName, applicant.surname]
                  .filter(Boolean)
                  .join(" ")}
              </strong>
            </p>
            <p>
              {applicant.dateOfBirth || "Date of birth missing"} ·{" "}
              {applicant.gender || "Gender not provided"} ·{" "}
              {applicant.nationality}
            </p>
            <p>{applicant.address || "Address not provided"}</p>
            <p>
              {applicant.previousSchool || "No previous school provided"}
              {applicant.previousClass ? ` · ${applicant.previousClass}` : ""}
            </p>
          </div>
        </section>
        <section className="admission-review-card">
          <header>
            <h4>Parents and guardians</h4>
          </header>
          <div className="admission-guardian-list">
            {applicant.guardians.map((guardian) => (
              <div key={guardian.id}>
                <strong>{guardian.fullName || "Name not provided"}</strong>
                <span>
                  {guardian.relationship || "Relationship not set"}
                  {guardian.isPrimary ? " · Primary" : ""}
                  {guardian.isEmergencyContact ? " · Emergency contact" : ""}
                </span>
                <span>
                  {guardian.phone || "No phone"}
                  {guardian.email ? ` · ${guardian.email}` : ""}
                </span>
                {guardian.address && <span>{guardian.address}</span>}
              </div>
            ))}
            {!primaryGuardian && <p>No guardian details provided.</p>}
          </div>
        </section>
        <section className="admission-review-card">
          <header>
            <h4>Supporting documents</h4>
          </header>
          <div className="student-attached-files">
            {applicant.documents.length ? (
              applicant.documents.map((document) => (
                <div className="student-attached-file" key={document.id}>
                  <span>
                    <FileCheck2 aria-hidden="true" size={15} />
                  </span>
                  <div>
                    <strong>{document.name}</strong>
                    <small>
                      {document.category} · {document.status}
                    </small>
                  </div>
                  {document.objectUrl ? (
                    <a
                      className="student-document-link"
                      href={document.objectUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      View
                    </a>
                  ) : (
                    <span className="student-file-unavailable">
                      Sample metadata
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p>No documents attached.</p>
            )}
          </div>
        </section>
      </div>

      {application.administrativeNotes.length > 0 && (
        <section className="student-notes-panel">
          <strong>Administrative notes</strong>
          {application.administrativeNotes.map((item, index) => (
            <p key={`${item}-${index}`}>{item}</p>
          ))}
        </section>
      )}
      {application.rejectionReason && (
        <FeedbackMessage tone="error">
          Rejection reason: {application.rejectionReason}
        </FeedbackMessage>
      )}

      {canReview &&
        application.status !== "enrolled" &&
        application.status !== "cancelled" && (
          <div className="admission-decision-panel">
            <label className="student-field">
              <span>Administrative note / additional information request</span>
              <textarea
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a note for the school record or request a document..."
                rows={2}
                value={note}
              />
            </label>
            {showRejectReason && (
              <FeedbackMessage tone="info">
                A clear rejection reason is required before this decision can be
                recorded.
              </FeedbackMessage>
            )}
            {message && (
              <FeedbackMessage
                tone={
                  message.startsWith("Application marked") ? "success" : "error"
                }
              >
                {message}
              </FeedbackMessage>
            )}
            <div className="admission-decision-actions">
              <StudentButton
                onClick={() => {
                  if (!note.trim()) {
                    setMessage(
                      "Add a note describing the additional information needed.",
                    );
                    return;
                  }
                  applyStatus("under_review");
                }}
                type="button"
                variant="secondary"
              >
                Request information
              </StudentButton>
              <StudentButton
                onClick={() => applyStatus("waitlisted")}
                type="button"
                variant="secondary"
              >
                Waitlist
              </StudentButton>
              <StudentButton
                onClick={() => {
                  if (!note.trim()) {
                    setShowRejectReason(true);
                    setMessage(
                      "Enter a reason before rejecting this application.",
                    );
                    return;
                  }
                  applyStatus("rejected");
                }}
                type="button"
                variant="danger"
              >
                Reject
              </StudentButton>
              <StudentButton
                disabled={!complete}
                onClick={() => applyStatus("approved")}
                type="button"
              >
                Approve application
              </StudentButton>
            </div>
            {!complete && (
              <p className="student-inline-hint">
                Approval is disabled until required student, class, academic
                period, and primary guardian details are complete.
              </p>
            )}
          </div>
        )}
      {application.status === "approved" && canManage && (
        <div className="admission-enrol-panel">
          <div>
            <strong>Ready to enrol</strong>
            <p>
              Approval does not create a student record until you confirm
              enrolment.
            </p>
          </div>
          <StudentButton
            disabled={!complete}
            onClick={convertToStudent}
            type="button"
          >
            Convert to enrolled student
          </StudentButton>
        </div>
      )}
      {application.status !== "enrolled" &&
        application.status !== "cancelled" &&
        canManage && (
          <div className="student-modal-footer-secondary">
            <button
              className="student-text-action student-text-action--danger"
              onClick={() => {
                cancelApplication(schoolId, application.id);
                onClose();
              }}
              type="button"
            >
              Cancel application
            </button>
            {application.status === "draft" && (
              <button
                className="student-text-action"
                onClick={onEdit}
                type="button"
              >
                Continue draft
              </button>
            )}
          </div>
        )}
    </StudentModal>
  );
}
