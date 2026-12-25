"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  UserRoundPlus,
  Users,
  X,
} from "lucide-react";
import type { DemoSchool, RoleId, WorkspaceViewId } from "./workspace-model";
import { BASIC_SCHOOL_CLASSES } from "./student-management-model";
import {
  fullEmployeeName,
  initialStaffEvents,
  type Department,
  type EmployeeInput,
  type EmployeeKind,
  type EmployeeRecord,
  type EmploymentStatus,
  type EmploymentType,
  type GuardianRecord,
  type PeopleSection,
  type TeacherAssignment,
} from "./people-management-model";
import { usePeopleManagement } from "./people-management-store";
import { useStudentManagement } from "./student-management-store";
import { useAttendanceManagement } from "./attendance-management-store";
import {
  StudentAvatar,
  StudentButton,
  StudentEmptyState,
  StudentModal,
  StudentPageHeading,
} from "./student-management-ui";

const employmentTypes: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Temporary",
];
const employmentStatuses: EmploymentStatus[] = [
  "Active",
  "On leave",
  "Suspended",
  "Resigned",
  "Terminated",
  "Retired",
];
const commonSubjects = [
  "English Language",
  "Mathematics",
  "Science",
  "Social Studies",
  "ICT",
  "Creative Arts",
  "Our World Our People",
  "French",
  "Religious and Moral Education",
];
const commonJobTitles = [
  "Headteacher or Principal",
  "School Administrator",
  "Accountant",
  "Secretary",
  "Librarian",
  "ICT Officer",
  "Laboratory Assistant",
  "Guidance and Counselling Officer",
  "Security Personnel",
  "Cleaner",
  "Driver",
];
const profileTabs = [
  "Personal",
  "Professional",
  "Employment",
  "Assigned classes",
  "Assigned subjects",
  "Timetable",
  "Attendance",
  "Emergency contact",
  "Documents",
  "Employment history",
  "Activity history",
] as const;
type ProfileTab = (typeof profileTabs)[number];

function isPeopleManager(role: RoleId) {
  return role === "school_owner" || role === "school_administrator";
}

function canViewPeople(role: RoleId) {
  return isPeopleManager(role) || role === "headteacher";
}

function sectionForRoute(view: WorkspaceViewId): PeopleSection {
  return view === "parents" ? "guardians" : "overview";
}

function statusClass(status: EmploymentStatus) {
  return `people-status people-status--${status.toLocaleLowerCase().replaceAll(" ", "-")}`;
}

function departmentName(
  departments: Department[],
  schoolId: string,
  departmentId: string,
) {
  return (
    departments.find(
      (department) =>
        department.schoolId === schoolId && department.id === departmentId,
    )?.name ?? "Unassigned"
  );
}

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows
    .map((row) =>
      row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([contents], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function makeEmployeeInput(
  schoolId: string,
  kind: EmployeeKind,
  person?: EmployeeRecord,
): EmployeeInput {
  return {
    id: person?.id,
    schoolId,
    kind,
    firstName: person?.firstName ?? "",
    middleName: person?.middleName ?? "",
    surname: person?.surname ?? "",
    gender: person?.gender ?? "",
    dateOfBirth: person?.dateOfBirth ?? "",
    nationality: person?.nationality ?? "Ghanaian",
    address: person?.address ?? "",
    phone: person?.phone ?? "",
    email: person?.email ?? "",
    photoName: person?.photoName ?? "",
    photoUrl: person?.photoUrl,
    highestQualification: person?.highestQualification ?? "",
    teachingQualification: person?.teachingQualification ?? "",
    specialisation: person?.specialisation ?? "",
    qualifiedSubjects: person?.qualifiedSubjects ?? [],
    yearsExperience: person?.yearsExperience ?? 0,
    previousEmployer: person?.previousEmployer ?? "",
    professionalRegistration: person?.professionalRegistration ?? "",
    jobTitle: person?.jobTitle ?? "",
    departmentId: person?.departmentId ?? "",
    employmentDate: person?.employmentDate ?? "",
    employmentType: person?.employmentType ?? "Full-time",
    status: person?.status ?? "Active",
    assignedClasses: person?.assignedClasses ?? [],
    assignedSubjects: person?.assignedSubjects ?? [],
    supervisor: person?.supervisor ?? "",
    responsibilities: person?.responsibilities ?? "",
    emergencyContactName: person?.emergencyContactName ?? "",
    emergencyContactPhone: person?.emergencyContactPhone ?? "",
    qualifications: person?.qualifications ?? [],
    documents: person?.documents ?? [],
    isDraft: person?.isDraft ?? false,
  };
}

function PeopleAvatar({
  person,
  large = false,
}: {
  person: Pick<EmployeeRecord, "firstName" | "surname" | "photoUrl">;
  large?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`people-photo${large ? " people-photo--large" : ""}`}
    >
      {person.photoUrl ? (
        <Image
          alt=""
          height={large ? 52 : 32}
          src={person.photoUrl}
          unoptimized
          width={large ? 52 : 32}
        />
      ) : (
        <>
          {person.firstName.charAt(0)}
          {person.surname.charAt(0)}
        </>
      )}
    </span>
  );
}

function PeopleField({
  label,
  children,
  required = false,
  hint,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="people-field">
      <span>
        {label}
        {required && <b aria-hidden="true"> *</b>}
      </span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function PeopleMetric({
  label,
  value,
  detail,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: number | string;
  detail: string;
  icon: typeof Users;
  tone?: string;
}) {
  return (
    <article className={`people-metric people-metric--${tone}`}>
      <span className="people-metric-icon">
        <Icon aria-hidden="true" size={18} />
      </span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function DistributionList({
  title,
  items,
}: {
  title: string;
  items: { label: string; count: number }[];
}) {
  const maximum = Math.max(...items.map((item) => item.count), 1);
  return (
    <section className="people-panel">
      <header className="people-panel-heading">
        <h3>{title}</h3>
      </header>
      <div className="people-distribution-list">
        {items.length ? (
          items.map((item) => (
            <div className="people-distribution-row" key={item.label}>
              <span>{item.label}</span>
              <div aria-label={`${item.count} people`} className="people-bar">
                <i style={{ width: `${(item.count / maximum) * 100}%` }} />
              </div>
              <strong>{item.count}</strong>
            </div>
          ))
        ) : (
          <p className="people-muted">No distribution data yet.</p>
        )}
      </div>
    </section>
  );
}

function EmployeeForm({
  schoolId,
  kind,
  person,
  departments,
  onClose,
  onSave,
}: {
  schoolId: string;
  kind: EmployeeKind;
  person?: EmployeeRecord;
  departments: Department[];
  onClose: () => void;
  onSave: (input: EmployeeInput) => void;
}) {
  const [form, setForm] = useState(() =>
    makeEmployeeInput(schoolId, kind, person),
  );
  const [error, setError] = useState("");
  const editableDepartments = departments.filter(
    (department) => department.schoolId === schoolId && !department.isArchived,
  );

  function update<K extends keyof EmployeeInput>(
    key: K,
    value: EmployeeInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(isDraft: boolean) {
    setError("");
    if (
      !isDraft &&
      (!form.firstName.trim() ||
        !form.surname.trim() ||
        !form.gender ||
        !form.dateOfBirth ||
        !form.phone.trim() ||
        !form.jobTitle.trim() ||
        !form.departmentId ||
        !form.employmentDate)
    ) {
      setError(
        "Complete the required name, personal, contact, and employment fields, or save this record as a draft.",
      );
      return;
    }
    try {
      onSave({ ...form, isDraft });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to save this record.",
      );
    }
  }

  return (
    <StudentModal
      description="This sample record stays in this browser session and is scoped to the selected school."
      onClose={onClose}
      size="wide"
      title={`${person ? "Update" : "Register"} ${kind === "teacher" ? "teacher" : "staff member"}`}
    >
      <div className="people-form">
        <section>
          <h3>Personal information</h3>
          <div className="people-form-grid">
            <PeopleField label="First name" required>
              <input
                autoComplete="given-name"
                onChange={(event) => update("firstName", event.target.value)}
                required={!form.isDraft}
                value={form.firstName}
              />
            </PeopleField>
            <PeopleField label="Middle name">
              <input
                onChange={(event) => update("middleName", event.target.value)}
                value={form.middleName}
              />
            </PeopleField>
            <PeopleField label="Surname" required>
              <input
                autoComplete="family-name"
                onChange={(event) => update("surname", event.target.value)}
                required={!form.isDraft}
                value={form.surname}
              />
            </PeopleField>
            <PeopleField label="Gender">
              <select
                onChange={(event) => update("gender", event.target.value)}
                value={form.gender}
              >
                <option value="">Select gender</option>
                <option>Female</option>
                <option>Male</option>
                <option>Prefer not to say</option>
              </select>
            </PeopleField>
            <PeopleField label="Date of birth">
              <input
                onChange={(event) => update("dateOfBirth", event.target.value)}
                type="date"
                value={form.dateOfBirth}
              />
            </PeopleField>
            <PeopleField label="Nationality">
              <input
                onChange={(event) => update("nationality", event.target.value)}
                value={form.nationality}
              />
            </PeopleField>
            <PeopleField label="Phone number">
              <input
                autoComplete="tel"
                onChange={(event) => update("phone", event.target.value)}
                placeholder="+233 24 000 0000"
                value={form.phone}
              />
            </PeopleField>
            <PeopleField label="Email address">
              <input
                autoComplete="email"
                onChange={(event) => update("email", event.target.value)}
                type="email"
                value={form.email}
              />
            </PeopleField>
            <PeopleField label="Residential address">
              <input
                onChange={(event) => update("address", event.target.value)}
                value={form.address}
              />
            </PeopleField>
            <PeopleField
              label="Passport photograph"
              hint="Select a local image; only its filename is included in this demo record."
            >
              <input
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setError("Choose a photograph smaller than 5 MB.");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      setError("");
                      update("photoName", file.name);
                      update("photoUrl", reader.result);
                    }
                  };
                  reader.onerror = () =>
                    setError("The selected photograph could not be read.");
                  reader.readAsDataURL(file);
                }}
                type="file"
              />
            </PeopleField>
            {form.photoName && (
              <p className="people-selected-file">
                Selected photo · {form.photoName}
              </p>
            )}
          </div>
        </section>

        {kind === "teacher" && (
          <section>
            <h3>Professional information</h3>
            <div className="people-form-grid">
              <PeopleField label="Highest educational qualification">
                <input
                  onChange={(event) =>
                    update("highestQualification", event.target.value)
                  }
                  value={form.highestQualification}
                />
              </PeopleField>
              <PeopleField label="Professional teaching qualification">
                <input
                  onChange={(event) =>
                    update("teachingQualification", event.target.value)
                  }
                  value={form.teachingQualification}
                />
              </PeopleField>
              <PeopleField label="Area of specialisation">
                <input
                  onChange={(event) =>
                    update("specialisation", event.target.value)
                  }
                  value={form.specialisation}
                />
              </PeopleField>
              <PeopleField
                label="Subjects qualified to teach"
                hint="Separate subjects with commas."
              >
                <input
                  list="people-subjects"
                  onChange={(event) =>
                    update(
                      "qualifiedSubjects",
                      event.target.value
                        .split(",")
                        .map((subject) => subject.trim())
                        .filter(Boolean),
                    )
                  }
                  value={form.qualifiedSubjects.join(", ")}
                />
                <datalist id="people-subjects">
                  {commonSubjects.map((subject) => (
                    <option key={subject} value={subject} />
                  ))}
                </datalist>
              </PeopleField>
              <PeopleField label="Years of teaching experience">
                <input
                  min="0"
                  onChange={(event) =>
                    update("yearsExperience", Number(event.target.value))
                  }
                  type="number"
                  value={form.yearsExperience}
                />
              </PeopleField>
              <PeopleField label="Previous school or employer">
                <input
                  onChange={(event) =>
                    update("previousEmployer", event.target.value)
                  }
                  value={form.previousEmployer}
                />
              </PeopleField>
              <PeopleField label="Teacher identification number">
                <input
                  disabled
                  value={person?.teacherId ?? "Assigned on save"}
                />
              </PeopleField>
              <PeopleField label="Professional registration details">
                <input
                  onChange={(event) =>
                    update("professionalRegistration", event.target.value)
                  }
                  value={form.professionalRegistration}
                />
              </PeopleField>
            </div>
          </section>
        )}

        <section>
          <h3>
            {kind === "teacher"
              ? "Employment and teaching"
              : "Employment information"}
          </h3>
          <div className="people-form-grid">
            <PeopleField label="Staff identification number">
              <input disabled value={person?.staffId ?? "Assigned on save"} />
            </PeopleField>
            <PeopleField label="Job title" required>
              <input
                list={kind === "staff" ? "people-job-titles" : undefined}
                onChange={(event) => update("jobTitle", event.target.value)}
                required={!form.isDraft}
                value={form.jobTitle}
              />
              {kind === "staff" && (
                <datalist id="people-job-titles">
                  {commonJobTitles.map((title) => (
                    <option key={title} value={title} />
                  ))}
                </datalist>
              )}
            </PeopleField>
            <PeopleField label="Department">
              <select
                onChange={(event) => update("departmentId", event.target.value)}
                value={form.departmentId}
              >
                <option value="">Unassigned</option>
                {editableDepartments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </PeopleField>
            <PeopleField label="Employment date">
              <input
                onChange={(event) =>
                  update("employmentDate", event.target.value)
                }
                type="date"
                value={form.employmentDate}
              />
            </PeopleField>
            <PeopleField label="Employment type">
              <select
                onChange={(event) =>
                  update("employmentType", event.target.value as EmploymentType)
                }
                value={form.employmentType}
              >
                {employmentTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </PeopleField>
            <PeopleField label="Employment status">
              <select
                onChange={(event) =>
                  update("status", event.target.value as EmploymentStatus)
                }
                value={form.status}
              >
                {employmentStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </PeopleField>
            <PeopleField label="Reporting supervisor">
              <input
                onChange={(event) => update("supervisor", event.target.value)}
                value={form.supervisor}
              />
            </PeopleField>
            {kind === "teacher" && (
              <>
                <PeopleField
                  label="Assigned classes"
                  hint="Separate class names with commas."
                >
                  <input
                    onChange={(event) =>
                      update(
                        "assignedClasses",
                        event.target.value
                          .split(",")
                          .map((name) => name.trim())
                          .filter(Boolean),
                      )
                    }
                    value={form.assignedClasses.join(", ")}
                  />
                </PeopleField>
                <PeopleField
                  label="Assigned subjects"
                  hint="Separate subjects with commas."
                >
                  <input
                    onChange={(event) =>
                      update(
                        "assignedSubjects",
                        event.target.value
                          .split(",")
                          .map((subject) => subject.trim())
                          .filter(Boolean),
                      )
                    }
                    value={form.assignedSubjects.join(", ")}
                  />
                </PeopleField>
              </>
            )}
            {kind === "staff" && (
              <>
                <PeopleField
                  label="Qualifications"
                  hint="Separate qualifications with commas."
                >
                  <input
                    onChange={(event) =>
                      update(
                        "qualifications",
                        event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      )
                    }
                    value={form.qualifications.join(", ")}
                  />
                </PeopleField>
                <PeopleField label="Job responsibilities">
                  <textarea
                    onChange={(event) =>
                      update("responsibilities", event.target.value)
                    }
                    rows={2}
                    value={form.responsibilities}
                  />
                </PeopleField>
              </>
            )}
            <PeopleField label="Emergency contact name">
              <input
                onChange={(event) =>
                  update("emergencyContactName", event.target.value)
                }
                value={form.emergencyContactName}
              />
            </PeopleField>
            <PeopleField label="Emergency contact phone">
              <input
                onChange={(event) =>
                  update("emergencyContactPhone", event.target.value)
                }
                value={form.emergencyContactPhone}
              />
            </PeopleField>
            <PeopleField
              label="Supporting document names"
              hint="Add document titles separated by commas."
            >
              <input
                onChange={(event) =>
                  update(
                    "documents",
                    event.target.value
                      .split(",")
                      .map((name) => name.trim())
                      .filter(Boolean)
                      .map((name, index) => ({
                        id: `${form.id ?? "new"}-document-${index}`,
                        name,
                        category: "Employment",
                        status: "Received" as const,
                      })),
                  )
                }
                value={form.documents
                  .map((document) => document.name)
                  .join(", ")}
              />
            </PeopleField>
            <PeopleField
              label="Attach supporting documents"
              hint="Files are processed in this browser; only document names are kept in the demo record."
            >
              <input
                accept=".pdf,.doc,.docx,image/*"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  const oversizedFile = files.find(
                    (file) => file.size > 10 * 1024 * 1024,
                  );
                  if (oversizedFile) {
                    setError(
                      `${oversizedFile.name} is larger than the 10 MB limit.`,
                    );
                    return;
                  }
                  setError("");
                  update("documents", [
                    ...form.documents,
                    ...files.map((file, index) => ({
                      id: `${Date.now()}-document-${index}`,
                      name: file.name,
                      category: "Employment",
                      status: "Received" as const,
                    })),
                  ]);
                }}
                type="file"
              />
            </PeopleField>
          </div>
        </section>
        {error && (
          <p className="people-form-error" role="alert">
            {error}
          </p>
        )}
        <div className="people-form-actions">
          <StudentButton onClick={onClose} type="button" variant="quiet">
            Cancel
          </StudentButton>
          <StudentButton
            onClick={() => submit(true)}
            type="button"
            variant="secondary"
          >
            Save draft
          </StudentButton>
          <StudentButton onClick={() => submit(false)} type="button">
            {person ? "Save changes" : "Register"}
          </StudentButton>
        </div>
      </div>
    </StudentModal>
  );
}

function GuardianForm({
  students,
  guardian,
  onClose,
  onSave,
}: {
  students: { id: string; name: string }[];
  guardian?: GuardianRecord;
  onClose: () => void;
  onSave: (input: {
    fullName: string;
    relationship: string;
    phone: string;
    email: string;
    address: string;
    occupation: string;
    studentId: string;
    isPrimary: boolean;
    isEmergencyContact: boolean;
  }) => void;
}) {
  const [fullName, setFullName] = useState(guardian?.fullName ?? "");
  const [relationship, setRelationship] = useState(
    guardian?.relationship ?? "Parent",
  );
  const [phone, setPhone] = useState(guardian?.phone ?? "");
  const [email, setEmail] = useState(guardian?.email ?? "");
  const [address, setAddress] = useState(guardian?.address ?? "");
  const [occupation, setOccupation] = useState(guardian?.occupation ?? "");
  const [studentId, setStudentId] = useState(guardian?.studentId ?? "");
  const [isPrimary, setIsPrimary] = useState(guardian?.isPrimary ?? false);
  const [isEmergencyContact, setIsEmergencyContact] = useState(
    guardian?.isEmergencyContact ?? false,
  );
  const [error, setError] = useState("");

  return (
    <StudentModal
      description="Guardian details are connected to a learner's school record."
      onClose={onClose}
      title={guardian ? "Update parent or guardian" : "Add parent or guardian"}
    >
      <form
        className="people-form"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          try {
            onSave({
              fullName,
              relationship,
              phone,
              email,
              address,
              occupation,
              studentId,
              isPrimary,
              isEmergencyContact,
            });
          } catch (reason) {
            setError(
              reason instanceof Error
                ? reason.message
                : "Unable to save this guardian.",
            );
          }
        }}
      >
        <div className="people-form-grid">
          <PeopleField label="Full name" required>
            <input
              onChange={(event) => setFullName(event.target.value)}
              required
              value={fullName}
            />
          </PeopleField>
          <PeopleField label="Relationship" required>
            <input
              onChange={(event) => setRelationship(event.target.value)}
              required
              value={relationship}
            />
          </PeopleField>
          <PeopleField label="Phone number" required>
            <input
              onChange={(event) => setPhone(event.target.value)}
              required
              value={phone}
            />
          </PeopleField>
          <PeopleField label="Email address">
            <input
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              value={email}
            />
          </PeopleField>
          <PeopleField label="Occupation">
            <input
              onChange={(event) => setOccupation(event.target.value)}
              value={occupation}
            />
          </PeopleField>
          <PeopleField label="Residential address">
            <input
              onChange={(event) => setAddress(event.target.value)}
              value={address}
            />
          </PeopleField>
          <PeopleField label="Linked learner" required>
            <select
              disabled={Boolean(guardian)}
              onChange={(event) => setStudentId(event.target.value)}
              required
              value={studentId}
            >
              <option value="">Select learner</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </select>
          </PeopleField>
          <label className="people-check-field">
            <input
              checked={isPrimary}
              onChange={(event) => setIsPrimary(event.target.checked)}
              type="checkbox"
            />
            Primary guardian
          </label>
          <label className="people-check-field">
            <input
              checked={isEmergencyContact}
              onChange={(event) => setIsEmergencyContact(event.target.checked)}
              type="checkbox"
            />
            Emergency contact
          </label>
        </div>
        {error && (
          <p className="people-form-error" role="alert">
            {error}
          </p>
        )}
        <div className="people-form-actions">
          <StudentButton onClick={onClose} type="button" variant="quiet">
            Cancel
          </StudentButton>
          <StudentButton type="submit">
            {guardian ? "Save changes" : "Add guardian"}
          </StudentButton>
        </div>
      </form>
    </StudentModal>
  );
}

function EmployeeProfile({
  person,
  department,
  assignments,
  onClose,
}: {
  person: EmployeeRecord;
  department: string;
  assignments: TeacherAssignment[];
  onClose: () => void;
}) {
  const [tab, setTab] = useState<ProfileTab>("Personal");
  const attendance = useAttendanceManagement();
  const staffAttendance = attendance.records.filter(
    (record) =>
      record.schoolId === person.schoolId &&
      record.personType === "staff" &&
      record.personId === person.id,
  );
  const staffPresent = staffAttendance.filter((record) => record.status === "present").length;
  const staffAbsent = staffAttendance.filter((record) => record.status === "absent").length;
  const staffLate = staffAttendance.filter((record) => record.status === "late").length;
  const staffExcused = staffAttendance.filter((record) => record.status === "excused").length;
  const personAssignments = assignments.filter(
    (assignment) =>
      assignment.schoolId === person.schoolId &&
      assignment.teacherId === person.id,
  );

  function detail(label: string, value?: string | number) {
    return (
      <div className="people-profile-detail" key={label}>
        <span>{label}</span>
        <strong>{value || "Not recorded"}</strong>
      </div>
    );
  }

  return (
    <StudentModal
      description={`${person.staffId}${person.teacherId ? ` · ${person.teacherId}` : ""}`}
      onClose={onClose}
      size="wide"
      title={fullEmployeeName(person)}
    >
      <div className="people-profile">
        <div className="people-profile-summary">
          <PeopleAvatar large person={person} />
          <div>
            <strong>
              {person.jobTitle ||
                (person.kind === "teacher" ? "Teacher" : "Staff member")}
            </strong>
            <span>{department}</span>
          </div>
          <span className={statusClass(person.status)}>{person.status}</span>
        </div>
        <div
          aria-label="Employee profile sections"
          className="people-profile-tabs"
        >
          {profileTabs
            .filter(
              (item) =>
                person.kind === "teacher" ||
                ![
                  "Professional",
                  "Assigned classes",
                  "Assigned subjects",
                  "Timetable",
                ].includes(item),
            )
            .map((item) => (
              <button
                aria-pressed={tab === item}
                className={tab === item ? "is-active" : ""}
                key={item}
                onClick={() => setTab(item)}
                type="button"
              >
                {item}
              </button>
            ))}
        </div>
        <section className="people-profile-content">
          {tab === "Personal" && (
            <div className="people-profile-grid">
              {detail("Gender", person.gender)}
              {detail("Date of birth", person.dateOfBirth)}
              {detail("Nationality", person.nationality)}
              {detail("Passport photograph", person.photoName)}
              {detail("Phone", person.phone)}
              {detail("Email", person.email)}
              {detail("Residential address", person.address)}
            </div>
          )}
          {tab === "Professional" && (
            <div className="people-profile-grid">
              {detail("Highest qualification", person.highestQualification)}
              {detail("Teaching qualification", person.teachingQualification)}
              {detail("Specialisation", person.specialisation)}
              {detail(
                "Qualified subjects",
                person.qualifiedSubjects.join(", "),
              )}
              {detail("Teaching experience", `${person.yearsExperience} years`)}
              {detail("Previous employer", person.previousEmployer)}
              {detail(
                "Professional registration",
                person.professionalRegistration,
              )}
            </div>
          )}
          {tab === "Employment" && (
            <div className="people-profile-grid">
              {detail("Department", department)}
              {detail("Job title", person.jobTitle)}
              {detail("Staff ID", person.staffId)}
              {detail("Employment date", person.employmentDate)}
              {detail("Employment type", person.employmentType)}
              {detail("Employment status", person.status)}
              {detail("Reporting supervisor", person.supervisor)}
              {detail("Job responsibilities", person.responsibilities)}
            </div>
          )}
          {tab === "Assigned classes" &&
            (personAssignments.length ? (
              <div className="people-assignment-cards">
                {personAssignments.map((assignment) => (
                  <article key={assignment.id}>
                    <strong>{assignment.className}</strong>
                    <span>
                      {assignment.academicYear} · {assignment.term}
                    </span>
                    {assignment.isClassTeacher && <small>Class teacher</small>}
                  </article>
                ))}
              </div>
            ) : (
              <p className="people-muted">No class assignments yet.</p>
            ))}
          {tab === "Assigned subjects" && (
            <div className="people-chip-list">
              {Array.from(
                new Set(personAssignments.flatMap((item) => item.subjects)),
              ).map((subject) => (
                <span key={subject}>{subject}</span>
              ))}
              {!personAssignments.length && (
                <p className="people-muted">No subject assignments yet.</p>
              )}
            </div>
          )}
          {tab === "Timetable" && (
            <div className="people-integration-note">
              <CalendarDays aria-hidden="true" size={18} />
              <span>
                Timetable lessons will appear here when the timetable module is
                connected.
              </span>
            </div>
          )}
          {tab === "Attendance" && (
            <div className="people-profile-grid">
              {detail("Sessions recorded", staffAttendance.length)}
              {detail("Present", staffPresent)}
              {detail("Absent", staffAbsent)}
              {detail("Late", staffLate)}
              {detail("Excused", staffExcused)}
              {detail(
                "Attendance percentage",
                staffAttendance.length
                  ? `${Math.round(((staffPresent + staffLate + staffExcused) / staffAttendance.length) * 100)}%`
                  : "0%",
              )}
            </div>
          )}
          {tab === "Emergency contact" && (
            <div className="people-profile-grid">
              <div className="people-profile-detail">
                <span>Emergency contact name</span>
                <strong>{person.emergencyContactName || "Not recorded"}</strong>
              </div>
              <div className="people-profile-detail">
                <span>Emergency contact phone</span>
                <strong>
                  {person.emergencyContactPhone || "Not recorded"}
                </strong>
              </div>
            </div>
          )}
          {tab === "Documents" &&
            (person.documents.length ? (
              <div className="people-document-list">
                {person.documents.map((document) => (
                  <article key={document.id}>
                    <FileText aria-hidden="true" size={17} />
                    <span>
                      <strong>{document.name}</strong>
                      <small>{document.category}</small>
                    </span>
                    <em>{document.status}</em>
                  </article>
                ))}
              </div>
            ) : (
              <p className="people-muted">No employment documents recorded.</p>
            ))}
          {tab === "Employment history" && (
            <div className="people-history-list">
              {person.employmentHistory.length ? (
                person.employmentHistory.map((event) => (
                  <article key={event.id}>
                    <time>{event.effectiveDate}</time>
                    <div>
                      <strong>{event.reason}</strong>
                      <span>
                        {event.previousPosition} → {event.newPosition}
                      </span>
                      <small>
                        {event.previousStatus} → {event.newStatus} · Recorded by{" "}
                        {event.actor}
                      </small>
                      {event.notes && <p>{event.notes}</p>}
                    </div>
                  </article>
                ))
              ) : (
                <p className="people-muted">No employment changes recorded.</p>
              )}
            </div>
          )}
          {tab === "Activity history" && (
            <div className="people-history-list">
              {person.activityHistory.length ? (
                person.activityHistory.map((event, index) => (
                  <article key={`${event}-${index}`}>
                    <time>{event.split(" · ").at(-1)}</time>
                    <div>
                      <strong>{event.split(" · ")[0]}</strong>
                    </div>
                  </article>
                ))
              ) : (
                <p className="people-muted">No activity recorded.</p>
              )}
              <p className="people-integration-note">
                Attendance, examination, and performance history will be
                available when those modules are integrated.
              </p>
            </div>
          )}
        </section>
      </div>
    </StudentModal>
  );
}

function DepartmentManager({
  schoolId,
  canManage,
  actor,
}: {
  schoolId: string;
  canManage: boolean;
  actor: string;
}) {
  const { departments, employees, saveDepartment, archiveDepartment } =
    usePeopleManagement();
  const [editing, setEditing] = useState<Department | null>(null);
  const [error, setError] = useState("");
  const schoolDepartments = departments.filter(
    (department) => department.schoolId === schoolId,
  );
  const schoolEmployees = employees.filter(
    (person) => person.schoolId === schoolId,
  );
  function beginEdit(department?: Department) {
    setError("");
    setEditing(
      department ?? {
        id: `department-${Date.now()}`,
        schoolId,
        name: "",
        description: "",
        headEmployeeId: "",
        isArchived: false,
      },
    );
  }

  return (
    <section className="people-panel">
      <header className="people-panel-heading">
        <div>
          <h3>Departments</h3>
          <p>Create school departments and appoint a department head.</p>
        </div>
        {canManage && (
          <StudentButton onClick={() => beginEdit()} type="button">
            <Plus aria-hidden="true" size={15} /> New department
          </StudentButton>
        )}
      </header>
      <div className="people-department-grid">
        {schoolDepartments.map((department) => {
          const head = schoolEmployees.find(
            (person) => person.id === department.headEmployeeId,
          );
          const members = schoolEmployees.filter(
            (person) =>
              person.departmentId === department.id &&
              !["Resigned", "Terminated", "Retired"].includes(person.status),
          );
          return (
            <article
              className={`people-department-card${department.isArchived ? " is-archived" : ""}`}
              key={department.id}
            >
              <span className="people-department-icon">
                <Building2 aria-hidden="true" size={18} />
              </span>
              <div>
                <strong>{department.name}</strong>
                <p>{department.description || "School department"}</p>
                <small>
                  {members.length} active member
                  {members.length === 1 ? "" : "s"}
                </small>
                {head && (
                  <small>Department head · {fullEmployeeName(head)}</small>
                )}
              </div>
              {department.isArchived ? (
                <span className="people-archived-tag">Archived</span>
              ) : (
                canManage && (
                  <div className="people-inline-actions">
                    <button
                      aria-label={`Edit ${department.name}`}
                      onClick={() => beginEdit(department)}
                      type="button"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      aria-label={`Archive ${department.name}`}
                      onClick={() => {
                        setError("");
                        try {
                          archiveDepartment(schoolId, department.id);
                        } catch (reason) {
                          setError(
                            reason instanceof Error
                              ? reason.message
                              : "Unable to archive department.",
                          );
                        }
                      }}
                      type="button"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )
              )}
            </article>
          );
        })}
      </div>
      {error && (
        <p className="people-form-error" role="alert">
          {error}
        </p>
      )}
      {editing && (
        <StudentModal
          onClose={() => setEditing(null)}
          title={
            schoolDepartments.some((item) => item.id === editing.id)
              ? "Edit department"
              : "Create department"
          }
        >
          <form
            className="people-form"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              try {
                saveDepartment(editing, actor);
                setEditing(null);
              } catch (reason) {
                setError(
                  reason instanceof Error
                    ? reason.message
                    : "Unable to save department.",
                );
              }
            }}
          >
            <PeopleField label="Department name" required>
              <input
                onChange={(event) =>
                  setEditing({ ...editing, name: event.target.value })
                }
                required
                value={editing.name}
              />
            </PeopleField>
            <PeopleField label="Description">
              <textarea
                onChange={(event) =>
                  setEditing({ ...editing, description: event.target.value })
                }
                rows={2}
                value={editing.description}
              />
            </PeopleField>
            <PeopleField label="Department head">
              <select
                onChange={(event) =>
                  setEditing({ ...editing, headEmployeeId: event.target.value })
                }
                value={editing.headEmployeeId}
              >
                <option value="">No department head</option>
                {schoolEmployees.map((person) => (
                  <option key={person.id} value={person.id}>
                    {fullEmployeeName(person)} · {person.jobTitle}
                  </option>
                ))}
              </select>
            </PeopleField>
            {error && (
              <p className="people-form-error" role="alert">
                {error}
              </p>
            )}
            <div className="people-form-actions">
              <StudentButton
                onClick={() => setEditing(null)}
                type="button"
                variant="quiet"
              >
                Cancel
              </StudentButton>
              <StudentButton type="submit">Save department</StudentButton>
            </div>
          </form>
        </StudentModal>
      )}
    </section>
  );
}

function AssignmentManager({
  schoolId,
  canManage,
  actor,
}: {
  schoolId: string;
  canManage: boolean;
  actor: string;
}) {
  const { employees, assignments, assignTeacher } = usePeopleManagement();
  const teachers = employees.filter(
    (person) =>
      person.schoolId === schoolId &&
      person.kind === "teacher" &&
      person.status === "Active",
  );
  const schoolAssignments = assignments.filter(
    (assignment) => assignment.schoolId === schoolId,
  );
  const [teacherId, setTeacherId] = useState("");
  const [className, setClassName] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [academicYear, setAcademicYear] = useState("2026/27");
  const [term, setTerm] = useState("Term 1");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string>();
  const [error, setError] = useState("");
  const workload = teachers
    .map((teacher) => ({
      teacher,
      count: schoolAssignments.filter((item) => item.teacherId === teacher.id)
        .length,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="people-stack">
      <section className="people-panel">
        <header className="people-panel-heading">
          <div>
            <h3>Teacher assignments</h3>
            <p>Academic-year and term-based class and subject allocations.</p>
          </div>
        </header>
        {canManage && (
          <form
            className="people-assignment-form"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              try {
                assignTeacher(
                  {
                    id: editingAssignmentId,
                    schoolId,
                    teacherId,
                    className,
                    subjects,
                    academicYear,
                    term,
                    isClassTeacher,
                  },
                  actor,
                );
                setEditingAssignmentId(undefined);
                setTeacherId("");
                setClassName("");
                setSubjects([]);
                setIsClassTeacher(false);
              } catch (reason) {
                setError(
                  reason instanceof Error
                    ? reason.message
                    : "Unable to save assignment.",
                );
              }
            }}
          >
            <label>
              <span>Teacher</span>
              <select
                onChange={(event) => setTeacherId(event.target.value)}
                required
                value={teacherId}
              >
                <option value="">Select teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {fullEmployeeName(teacher)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Class</span>
              <select
                onChange={(event) => setClassName(event.target.value)}
                required
                value={className}
              >
                <option value="">Select class</option>
                {BASIC_SCHOOL_CLASSES.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.name}>
                    {schoolClass.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Academic year</span>
              <select
                onChange={(event) => setAcademicYear(event.target.value)}
                value={academicYear}
              >
                <option>2026/27</option>
                <option>2027/28</option>
              </select>
            </label>
            <label>
              <span>Term</span>
              <select
                onChange={(event) => setTerm(event.target.value)}
                value={term}
              >
                <option>Term 1</option>
                <option>Term 2</option>
                <option>Term 3</option>
              </select>
            </label>
            <fieldset className="people-subject-choices">
              <legend>Subjects</legend>
              {commonSubjects.map((subject) => (
                <label key={subject}>
                  <input
                    checked={subjects.includes(subject)}
                    onChange={(event) =>
                      setSubjects((current) =>
                        event.target.checked
                          ? [...current, subject]
                          : current.filter((value) => value !== subject),
                      )
                    }
                    type="checkbox"
                  />
                  {subject}
                </label>
              ))}
            </fieldset>
            <label className="people-check-field">
              <input
                checked={isClassTeacher}
                onChange={(event) => setIsClassTeacher(event.target.checked)}
                type="checkbox"
              />
              Designate as class teacher
            </label>
            {error && (
              <p className="people-form-error" role="alert">
                {error}
              </p>
            )}
            <StudentButton type="submit">
              <Plus aria-hidden="true" size={15} />{" "}
              {editingAssignmentId ? "Update assignment" : "Save assignment"}
            </StudentButton>
            {editingAssignmentId && (
              <StudentButton
                onClick={() => {
                  setEditingAssignmentId(undefined);
                  setTeacherId("");
                  setClassName("");
                  setSubjects([]);
                  setIsClassTeacher(false);
                }}
                type="button"
                variant="quiet"
              >
                Cancel edit
              </StudentButton>
            )}
          </form>
        )}
        <div className="people-table-wrap">
          <table className="people-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Class</th>
                <th>Subjects</th>
                <th>Academic period</th>
                <th>Role</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {schoolAssignments.map((assignment) => {
                const teacher =
                  teachers.find(
                    (person) => person.id === assignment.teacherId,
                  ) ??
                  employees.find(
                    (person) => person.id === assignment.teacherId,
                  );
                return (
                  <tr key={assignment.id}>
                    <td>{teacher ? fullEmployeeName(teacher) : "—"}</td>
                    <td>{assignment.className}</td>
                    <td>{assignment.subjects.join(", ")}</td>
                    <td>
                      {assignment.academicYear} · {assignment.term}
                    </td>
                    <td>
                      {assignment.isClassTeacher
                        ? "Class teacher"
                        : "Subject teacher"}
                    </td>
                    {canManage && (
                      <td>
                        <button
                          aria-label={`Edit assignment for ${teacher ? fullEmployeeName(teacher) : "teacher"} in ${assignment.className}`}
                          className="people-icon-action"
                          onClick={() => {
                            setEditingAssignmentId(assignment.id);
                            setTeacherId(assignment.teacherId);
                            setClassName(assignment.className);
                            setSubjects(assignment.subjects);
                            setAcademicYear(assignment.academicYear);
                            setTerm(assignment.term);
                            setIsClassTeacher(assignment.isClassTeacher);
                          }}
                          type="button"
                        >
                          <Pencil aria-hidden="true" size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!schoolAssignments.length && (
            <StudentEmptyState
              title="No assignments yet"
              description="Create a teacher assignment to see workloads here."
            />
          )}
        </div>
      </section>
      <section className="people-panel">
        <header className="people-panel-heading">
          <div>
            <h3>Teacher workloads</h3>
            <p>Number of class and subject assignment groups.</p>
          </div>
        </header>
        <div className="people-workload-list">
          {workload.map(({ teacher, count }) => (
            <article key={teacher.id}>
              <PeopleAvatar person={teacher} />
              <span>
                <strong>{fullEmployeeName(teacher)}</strong>
                <small>
                  {teacher.assignedSubjects.join(", ") ||
                    "No subjects assigned"}
                </small>
              </span>
              <b>
                {count} {count === 1 ? "class" : "classes"}
              </b>
            </article>
          ))}
          {!workload.length && (
            <p className="people-muted">No active teachers in this school.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function LifecycleManager({
  schoolId,
  canManage,
  actor,
}: {
  schoolId: string;
  canManage: boolean;
  actor: string;
}) {
  const { employees, recordLifecycle } = usePeopleManagement();
  const people = employees.filter((person) => person.schoolId === schoolId);
  const [employeeId, setEmployeeId] = useState("");
  const [effectiveDate, setEffectiveDate] = useState(
    new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Accra" }),
  );
  const [newPosition, setNewPosition] = useState("");
  const [newStatus, setNewStatus] = useState<EmploymentStatus>("Active");
  const [reason, setReason] = useState("Role change");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const history = people
    .flatMap((person) =>
      person.employmentHistory.map((event) => ({ person, event })),
    )
    .sort((a, b) => b.event.effectiveDate.localeCompare(a.event.effectiveDate));

  return (
    <div className="people-stack">
      {canManage && (
        <section className="people-panel">
          <header className="people-panel-heading">
            <div>
              <h3>Record an employment change</h3>
              <p>Each event is added to the employee’s permanent history.</p>
            </div>
          </header>
          <form
            className="people-lifecycle-form"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              setMessage("");
              try {
                recordLifecycle(
                  schoolId,
                  employeeId,
                  { effectiveDate, newPosition, newStatus, reason, notes },
                  actor,
                );
                setMessage("Employment history updated.");
                setNotes("");
              } catch (reasonError) {
                setError(
                  reasonError instanceof Error
                    ? reasonError.message
                    : "Unable to record this change.",
                );
              }
            }}
          >
            <PeopleField label="Employee" required>
              <select
                onChange={(event) => setEmployeeId(event.target.value)}
                required
                value={employeeId}
              >
                <option value="">Select employee</option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {fullEmployeeName(person)} · {person.jobTitle}
                  </option>
                ))}
              </select>
            </PeopleField>
            <PeopleField label="Effective date" required>
              <input
                onChange={(event) => setEffectiveDate(event.target.value)}
                required
                type="date"
                value={effectiveDate}
              />
            </PeopleField>
            <PeopleField label="New position">
              <input
                onChange={(event) => setNewPosition(event.target.value)}
                value={newPosition}
              />
            </PeopleField>
            <PeopleField label="New status">
              <select
                onChange={(event) =>
                  setNewStatus(event.target.value as EmploymentStatus)
                }
                value={newStatus}
              >
                {employmentStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </PeopleField>
            <PeopleField label="Change type / reason" required>
              <select
                onChange={(event) => setReason(event.target.value)}
                value={reason}
              >
                <option>New employment</option>
                <option>Role change</option>
                <option>Department change</option>
                <option>Promotion</option>
                <option>Contract renewal</option>
                <option>Leave status</option>
                <option>Suspension</option>
                <option>Resignation</option>
                <option>Termination</option>
                <option>Retirement</option>
              </select>
            </PeopleField>
            <PeopleField label="Administrative notes">
              <textarea
                onChange={(event) => setNotes(event.target.value)}
                rows={2}
                value={notes}
              />
            </PeopleField>
            {error && (
              <p className="people-form-error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="people-form-success" role="status">
                {message}
              </p>
            )}
            <StudentButton disabled={!employeeId} type="submit">
              <Check aria-hidden="true" size={15} /> Record change
            </StudentButton>
          </form>
        </section>
      )}
      <section className="people-panel">
        <header className="people-panel-heading">
          <div>
            <h3>Employment history</h3>
            <p>
              Role, contract, department, and status events for this school.
            </p>
          </div>
        </header>
        <div className="people-history-list">
          {history.length ? (
            history.map(({ person, event }) => (
              <article key={event.id}>
                <time>{event.effectiveDate}</time>
                <div>
                  <strong>
                    {fullEmployeeName(person)} · {event.reason}
                  </strong>
                  <span>
                    {event.previousPosition} → {event.newPosition}
                  </span>
                  <small>
                    {event.previousStatus} → {event.newStatus} · {event.actor}
                  </small>
                  {event.notes && <p>{event.notes}</p>}
                </div>
              </article>
            ))
          ) : (
            <StudentEmptyState
              title="No employment changes recorded"
              description="New employment and lifecycle events will appear in this history."
            />
          )}
        </div>
      </section>
    </div>
  );
}

function GuardianDirectory({
  schoolId,
  canManage,
  onAdd,
  onEdit,
}: {
  schoolId: string;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (guardian: GuardianRecord) => void;
}) {
  const { guardians } = usePeopleManagement();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const filtered = guardians
    .filter((guardian) => guardian.schoolId === schoolId)
    .filter((guardian) =>
      [guardian.fullName, guardian.phone, guardian.email, guardian.studentName]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()),
    );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="people-panel">
      <header className="people-panel-heading">
        <div>
          <h3>Parents and guardians</h3>
          <p>Contacts connected to learners at this school.</p>
        </div>
        {canManage && (
          <StudentButton onClick={onAdd} type="button">
            <Plus aria-hidden="true" size={15} /> Add guardian
          </StudentButton>
        )}
      </header>
      <div className="people-directory-toolbar">
        <label className="people-search">
          <Search aria-hidden="true" size={16} />
          <input
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, email or learner"
            value={search}
          />
        </label>
        <StudentButton
          onClick={() =>
            downloadCsv("guardian-directory.csv", [
              ["Name", "Relationship", "Phone", "Email", "Learner"],
              ...filtered.map((guardian) => [
                guardian.fullName,
                guardian.relationship,
                guardian.phone,
                guardian.email,
                guardian.studentName,
              ]),
            ])
          }
          type="button"
          variant="secondary"
        >
          <Download aria-hidden="true" size={15} /> Export CSV
        </StudentButton>
      </div>
      <div className="people-table-wrap">
        <table className="people-table">
          <thead>
            <tr>
              <th>Parent / guardian</th>
              <th>Relationship</th>
              <th>Contact</th>
              <th>Linked learner</th>
              <th>Designations</th>
              {canManage && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((guardian) => (
              <tr key={guardian.recordId}>
                <td>
                  <span className="people-person-cell">
                    <StudentAvatar
                      firstName={guardian.fullName.split(" ")[0] ?? ""}
                      surname={guardian.fullName.split(" ").at(-1) ?? ""}
                    />
                    <strong>{guardian.fullName}</strong>
                  </span>
                </td>
                <td>{guardian.relationship}</td>
                <td>
                  <span>{guardian.phone}</span>
                  {guardian.email && <small>{guardian.email}</small>}
                </td>
                <td>{guardian.studentName}</td>
                <td>
                  {guardian.isPrimary ? "Primary" : "Guardian"}
                  {guardian.isEmergencyContact ? " · Emergency contact" : ""}
                </td>
                {canManage && (
                  <td>
                    <button
                      aria-label={`Edit ${guardian.fullName}`}
                      className="people-icon-action"
                      onClick={() => onEdit(guardian)}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <StudentEmptyState
            title="No guardian records found"
            description="Add a parent or guardian, or adjust the search."
            action={
              canManage ? (
                <StudentButton onClick={onAdd} type="button">
                  Add guardian
                </StudentButton>
              ) : undefined
            }
          />
        )}
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
        count={filtered.length}
      />
    </section>
  );
}

function Pagination({
  page,
  totalPages,
  count,
  onChange,
}: {
  page: number;
  totalPages: number;
  count: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="people-pagination">
      <span>
        {count
          ? `Page ${page} of ${totalPages} · ${count} records`
          : "0 records"}
      </span>
      <div>
        <button
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          type="button"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          type="button"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function PeopleManagementModule({
  role,
  school,
  activeView,
  actor,
}: {
  role: RoleId;
  school?: DemoSchool;
  activeView: WorkspaceViewId;
  actor: string;
}) {
  const {
    employees,
    departments,
    assignments,
    guardians,
    activities,
    saveEmployee,
    verifyEmployee,
    addGuardian,
    updateGuardian,
  } = usePeopleManagement();
  const { students } = useStudentManagement();
  const [section, setSection] = useState<PeopleSection>(() =>
    sectionForRoute(activeView),
  );
  const [employeeKind, setEmployeeKind] = useState<EmployeeKind>("teacher");
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRecord>();
  const [viewingEmployee, setViewingEmployee] = useState<EmployeeRecord>();
  const [guardianToEdit, setGuardianToEdit] = useState<GuardianRecord>();
  const [guardianFormOpen, setGuardianFormOpen] = useState(false);
  const [directorySearch, setDirectorySearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [directoryError, setDirectoryError] = useState("");
  const canManage = isPeopleManager(role);
  const schoolId = school?.id ?? "";
  const schoolEmployees = employees.filter(
    (person) => person.schoolId === schoolId,
  );
  const staff = schoolEmployees.filter((person) => person.kind === "staff");
  const linkedStudents = students
    .filter((student) => student.schoolId === schoolId)
    .map((student) => ({
      id: student.id,
      name: [student.firstName, student.middleName, student.surname]
        .filter(Boolean)
        .join(" "),
    }));
  const schoolGuardians = guardians.filter(
    (guardian) => guardian.schoolId === schoolId,
  );
  const schoolActivities = activities.filter(
    (event) => event.schoolId === schoolId,
  );
  const schoolDepartments = departments.filter(
    (department) => department.schoolId === schoolId && !department.isArchived,
  );
  const upcomingEvents = initialStaffEvents.filter(
    (event) => event.schoolId === schoolId,
  );

  useEffect(() => {
    setSection(sectionForRoute(activeView));
  }, [activeView]);

  const teachers = schoolEmployees.filter(
    (person) => person.kind === "teacher",
  );
  const activeEmployees = schoolEmployees.filter(
    (person) => person.status === "Active" && !person.isDraft,
  );
  const inactiveEmployees = schoolEmployees.filter(
    (person) => person.status !== "Active" && !person.isDraft,
  );
  const recentRegistrations = schoolEmployees
    .filter((person) => person.activityHistory[0]?.startsWith("Registration"))
    .sort((a, b) =>
      (b.activityHistory[0] ?? "").localeCompare(a.activityHistory[0] ?? ""),
    )
    .slice(0, 4);
  const pendingVerification = schoolEmployees.filter(
    (person) => !person.isVerified,
  ).length;
  const incompleteRecords = schoolEmployees.filter(
    (person) =>
      person.isDraft ||
      !person.firstName ||
      !person.surname ||
      !person.phone ||
      !person.departmentId ||
      !person.employmentDate,
  ).length;

  const directoryKind =
    section === "teachers"
      ? "teacher"
      : section === "staff"
        ? "staff"
        : undefined;
  const filteredEmployees = useMemo(() => {
    const searchTerm = directorySearch.trim().toLocaleLowerCase();
    return schoolEmployees
      .filter((person) => !directoryKind || person.kind === directoryKind)
      .filter((person) =>
        [
          fullEmployeeName(person),
          person.staffId,
          person.teacherId,
          person.jobTitle,
          person.phone,
          person.email,
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(searchTerm),
      )
      .filter(
        (person) =>
          departmentFilter === "all" ||
          person.departmentId === departmentFilter,
      )
      .filter(
        (person) =>
          subjectFilter === "all" ||
          person.qualifiedSubjects.includes(subjectFilter) ||
          person.assignedSubjects.includes(subjectFilter),
      )
      .filter(
        (person) =>
          typeFilter === "all" || person.employmentType === typeFilter,
      )
      .filter(
        (person) => statusFilter === "all" || person.status === statusFilter,
      )
      .sort((a, b) => {
        if (sortBy === "department") {
          return departmentName(
            departments,
            schoolId,
            a.departmentId,
          ).localeCompare(
            departmentName(departments, schoolId, b.departmentId),
          );
        }
        if (sortBy === "employmentDate") {
          return b.employmentDate.localeCompare(a.employmentDate);
        }
        return fullEmployeeName(a).localeCompare(fullEmployeeName(b));
      });
  }, [
    schoolEmployees,
    directoryKind,
    directorySearch,
    departmentFilter,
    subjectFilter,
    typeFilter,
    statusFilter,
    sortBy,
    departments,
    schoolId,
  ]);
  const pageSize = 7;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize),
  );
  const visibleEmployees = filteredEmployees.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  function beginEmployeeForm(kind: EmployeeKind, person?: EmployeeRecord) {
    setEmployeeKind(kind);
    setEditingEmployee(person);
    setDirectoryError("");
  }

  function handleSaveEmployee(input: EmployeeInput) {
    saveEmployee(input, actor);
    setEditingEmployee(undefined);
  }

  function exportEmployees(records: EmployeeRecord[]) {
    downloadCsv("people-directory.csv", [
      [
        "Staff ID",
        "Teacher ID",
        "Name",
        "Job title",
        "Department",
        "Subjects",
        "Classes",
        "Employment type",
        "Status",
        "Phone",
        "Email",
      ],
      ...records.map((person) => [
        person.staffId,
        person.teacherId,
        fullEmployeeName(person),
        person.jobTitle,
        departmentName(departments, schoolId, person.departmentId),
        person.assignedSubjects.join("; "),
        person.assignedClasses.join("; "),
        person.employmentType,
        person.status,
        person.phone,
        person.email,
      ]),
    ]);
  }

  function exportSelected() {
    const selected = filteredEmployees.filter((person) =>
      selectedIds.includes(person.id),
    );
    if (selected.length) exportEmployees(selected);
  }

  function renderDirectory(kind: EmployeeKind) {
    const title =
      kind === "teacher" ? "Teacher directory" : "General staff directory";
    return (
      <section className="people-panel">
        <header className="people-panel-heading">
          <div>
            <h3>{title}</h3>
            <p>
              {kind === "teacher"
                ? "Manage teacher profiles, subjects, classes, and employment."
                : "Manage non-teaching employees and school support teams."}
            </p>
          </div>
          {canManage && (
            <StudentButton
              onClick={() => beginEmployeeForm(kind)}
              type="button"
            >
              <Plus aria-hidden="true" size={15} /> Register{" "}
              {kind === "teacher" ? "teacher" : "staff member"}
            </StudentButton>
          )}
        </header>
        <div className="people-directory-toolbar">
          <label className="people-search">
            <Search aria-hidden="true" size={16} />
            <input
              onChange={(event) => {
                setDirectorySearch(event.target.value);
                setPage(1);
              }}
              placeholder={`Search ${kind === "teacher" ? "teacher" : "staff"} name, ID, role or contact`}
              value={directorySearch}
            />
          </label>
          <StudentButton
            onClick={() => exportEmployees(filteredEmployees)}
            type="button"
            variant="secondary"
          >
            <Download aria-hidden="true" size={15} /> Export CSV
          </StudentButton>
        </div>
        <div className="people-filter-row">
          <label>
            <Filter aria-hidden="true" size={14} />
            <select
              aria-label="Filter by department"
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setPage(1);
              }}
              value={departmentFilter}
            >
              <option value="all">All departments</option>
              {schoolDepartments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
          {kind === "teacher" && (
            <label>
              <GraduationCap aria-hidden="true" size={14} />
              <select
                aria-label="Filter by subject"
                onChange={(event) => {
                  setSubjectFilter(event.target.value);
                  setPage(1);
                }}
                value={subjectFilter}
              >
                <option value="all">All subjects</option>
                {commonSubjects.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            <BriefcaseBusiness aria-hidden="true" size={14} />
            <select
              aria-label="Filter by employment type"
              onChange={(event) => {
                setTypeFilter(event.target.value);
                setPage(1);
              }}
              value={typeFilter}
            >
              <option value="all">All employment types</option>
              {employmentTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            <UserCheck aria-hidden="true" size={14} />
            <select
              aria-label="Filter by status"
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              value={statusFilter}
            >
              <option value="all">All statuses</option>
              {employmentStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            <ArrowDownWideNarrow aria-hidden="true" size={14} />
            <select
              aria-label="Sort directory"
              onChange={(event) => setSortBy(event.target.value)}
              value={sortBy}
            >
              <option value="name">Sort by name</option>
              <option value="department">Sort by department</option>
              <option value="employmentDate">Newest employment</option>
            </select>
          </label>
        </div>
        {selectedIds.length > 0 && (
          <div className="people-selection-bar">
            <span>{selectedIds.length} selected</span>
            <button onClick={exportSelected} type="button">
              <Download size={14} /> Export selected
            </button>
            <button onClick={() => setSelectedIds([])} type="button">
              Clear selection
            </button>
          </div>
        )}
        {directoryError && (
          <p className="people-form-error" role="alert">
            {directoryError}
          </p>
        )}
        <div className="people-table-wrap">
          <table className="people-table">
            <thead>
              <tr>
                {canManage && (
                  <th>
                    <input
                      aria-label="Select all visible staff"
                      checked={
                        visibleEmployees.length > 0 &&
                        visibleEmployees.every((person) =>
                          selectedIds.includes(person.id),
                        )
                      }
                      onChange={(event) =>
                        setSelectedIds((current) =>
                          event.target.checked
                            ? Array.from(
                                new Set([
                                  ...current,
                                  ...visibleEmployees.map(
                                    (person) => person.id,
                                  ),
                                ]),
                              )
                            : current.filter(
                                (id) =>
                                  !visibleEmployees.some(
                                    (person) => person.id === id,
                                  ),
                              ),
                        )
                      }
                      type="checkbox"
                    />
                  </th>
                )}
                <th>{kind === "teacher" ? "Teacher" : "Staff member"}</th>
                <th>Department</th>
                {kind === "teacher" && (
                  <>
                    <th>Subjects</th>
                    <th>Assigned classes</th>
                  </>
                )}
                <th>Employment</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleEmployees.map((person) => (
                <tr key={person.id}>
                  {canManage && (
                    <td>
                      <input
                        aria-label={`Select ${fullEmployeeName(person)}`}
                        checked={selectedIds.includes(person.id)}
                        onChange={(event) =>
                          setSelectedIds((current) =>
                            event.target.checked
                              ? [...current, person.id]
                              : current.filter((id) => id !== person.id),
                          )
                        }
                        type="checkbox"
                      />
                    </td>
                  )}
                  <td>
                    <span className="people-person-cell">
                      <PeopleAvatar person={person} />
                      <span>
                        <strong>{fullEmployeeName(person)}</strong>
                        <small>
                          {kind === "teacher"
                            ? person.teacherId
                            : person.staffId}{" "}
                          · {person.jobTitle || "Draft profile"}
                        </small>
                      </span>
                    </span>
                  </td>
                  <td>
                    {departmentName(departments, schoolId, person.departmentId)}
                  </td>
                  {kind === "teacher" && (
                    <>
                      <td>
                        {person.assignedSubjects.length
                          ? person.assignedSubjects.join(", ")
                          : person.qualifiedSubjects.join(", ") || "—"}
                      </td>
                      <td>{person.assignedClasses.join(", ") || "—"}</td>
                    </>
                  )}
                  <td>
                    <span>{person.employmentType}</span>
                    <small>
                      {person.employmentDate || "Date not recorded"}
                    </small>
                  </td>
                  <td>
                    <span>{person.phone || "No phone"}</span>
                    <small>{person.email || "No email"}</small>
                  </td>
                  <td>
                    <span className={statusClass(person.status)}>
                      {person.status}
                    </span>
                    {person.isDraft && <small>Draft record</small>}
                  </td>
                  <td>
                    <span className="people-row-actions">
                      <button
                        aria-label={`View ${fullEmployeeName(person)}`}
                        className="people-icon-action"
                        onClick={() => setViewingEmployee(person)}
                        type="button"
                      >
                        <Eye aria-hidden="true" size={15} />
                      </button>
                      {canManage && (
                        <button
                          aria-label={`Edit ${fullEmployeeName(person)}`}
                          className="people-icon-action"
                          onClick={() => beginEmployeeForm(kind, person)}
                          type="button"
                        >
                          <Pencil aria-hidden="true" size={15} />
                        </button>
                      )}
                      {canManage && !person.isVerified && (
                        <button
                          aria-label={`Verify ${fullEmployeeName(person)}`}
                          className="people-icon-action"
                          onClick={() => {
                            setDirectoryError("");
                            try {
                              verifyEmployee(schoolId, person.id, actor);
                            } catch (reason) {
                              setDirectoryError(
                                reason instanceof Error
                                  ? reason.message
                                  : "Unable to verify this record.",
                              );
                            }
                          }}
                          type="button"
                        >
                          <BadgeCheck aria-hidden="true" size={15} />
                        </button>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visibleEmployees.length && (
            <StudentEmptyState
              title="No matching people found"
              description="Adjust filters or register a new record for this school."
              action={
                canManage ? (
                  <StudentButton
                    onClick={() => beginEmployeeForm(kind)}
                    type="button"
                  >
                    Register {kind === "teacher" ? "teacher" : "staff member"}
                  </StudentButton>
                ) : undefined
              }
            />
          )}
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          count={filteredEmployees.length}
          onChange={setPage}
        />
      </section>
    );
  }

  if (!canViewPeople(role)) {
    return (
      <div className="people-management-page">
        <StudentEmptyState
          title="People records are not available in this role"
          description="Parents, learners, and platform administrators do not have access to school employee directories in this preview."
        />
      </div>
    );
  }
  if (!school) {
    return (
      <div className="people-management-page">
        <StudentEmptyState
          title="Choose a school workspace"
          description="Select an authorised school before viewing people records."
        />
      </div>
    );
  }

  const navSections: {
    id: PeopleSection;
    label: string;
    icon: typeof Users;
  }[] = [
    { id: "overview", label: "Overview", icon: Users },
    { id: "teachers", label: "Teachers", icon: GraduationCap },
    { id: "staff", label: "General staff", icon: BriefcaseBusiness },
    { id: "guardians", label: "Parents & guardians", icon: UserRoundPlus },
    ...(canManage
      ? [
          { id: "departments" as const, label: "Departments", icon: Building2 },
          {
            id: "assignments" as const,
            label: "Teacher assignments",
            icon: ClipboardList,
          },
          {
            id: "lifecycle" as const,
            label: "Employment history",
            icon: CalendarDays,
          },
        ]
      : [
          {
            id: "assignments" as const,
            label: "Teacher assignments",
            icon: ClipboardList,
          },
        ]),
  ];

  return (
    <div className="people-management-page">
      <StudentPageHeading
        description={`${school.name} · Organise the people who make your school thrive.`}
        eyebrow="PEOPLE MANAGEMENT"
        title="People management"
        action={
          canManage ? (
            <StudentButton
              onClick={() => beginEmployeeForm("teacher")}
              type="button"
            >
              <Plus aria-hidden="true" size={15} /> Register teacher
            </StudentButton>
          ) : undefined
        }
      />
      <nav
        aria-label="People management sections"
        className="people-section-nav"
      >
        {navSections.map(({ id, label, icon: Icon }) => (
          <button
            aria-current={section === id ? "page" : undefined}
            className={section === id ? "is-active" : ""}
            key={id}
            onClick={() => setSection(id)}
            type="button"
          >
            <Icon aria-hidden="true" size={15} />
            {label}
          </button>
        ))}
      </nav>

      {section === "overview" && (
        <div className="people-stack">
          <div className="people-metric-grid">
            <PeopleMetric
              detail="Across this school"
              icon={GraduationCap}
              label="Teachers"
              value={teachers.length}
            />
            <PeopleMetric
              detail="Non-teaching personnel"
              icon={BriefcaseBusiness}
              label="General staff"
              tone="green"
              value={staff.length}
            />
            <PeopleMetric
              detail="Current employees"
              icon={UserCheck}
              label="Active employees"
              tone="blue"
              value={activeEmployees.length}
            />
            <PeopleMetric
              detail="Leave or other status"
              icon={ShieldAlert}
              label="Inactive employees"
              tone="sand"
              value={inactiveEmployees.length}
            />
            <PeopleMetric
              detail="Created this session"
              icon={UserRoundPlus}
              label="New registrations"
              tone="violet"
              value={
                schoolEmployees.filter((person) =>
                  person.activityHistory[0]?.startsWith("Registration"),
                ).length
              }
            />
            <PeopleMetric
              detail="Connected to learners"
              icon={Users}
              label="Parents & guardians"
              tone="blue"
              value={schoolGuardians.length}
            />
            <PeopleMetric
              detail="Need a review"
              icon={BadgeCheck}
              label="Awaiting verification"
              tone="sand"
              value={pendingVerification}
            />
            <PeopleMetric
              detail="Missing key details or draft"
              icon={FileText}
              label="Incomplete records"
              tone="violet"
              value={incompleteRecords}
            />
          </div>

          {canManage && (
            <section className="people-panel">
              <header className="people-panel-heading">
                <div>
                  <h3>Quick actions</h3>
                  <p>Common tasks for your people office.</p>
                </div>
              </header>
              <div className="people-quick-actions">
                <button
                  onClick={() => beginEmployeeForm("teacher")}
                  type="button"
                >
                  <span>
                    <GraduationCap size={17} />
                  </span>
                  <strong>Register teacher</strong>
                  <small>Capture professional and teaching details</small>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => beginEmployeeForm("staff")}
                  type="button"
                >
                  <span>
                    <BriefcaseBusiness size={17} />
                  </span>
                  <strong>Register staff member</strong>
                  <small>Add a non-teaching employee</small>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => {
                    setSection("guardians");
                    setGuardianToEdit(undefined);
                    setGuardianFormOpen(true);
                  }}
                  type="button"
                >
                  <span>
                    <UserRoundPlus size={17} />
                  </span>
                  <strong>Add parent / guardian</strong>
                  <small>Connect a contact to a learner</small>
                  <ArrowRight size={14} />
                </button>
                <button onClick={() => setSection("staff")} type="button">
                  <span>
                    <Users size={17} />
                  </span>
                  <strong>View staff directory</strong>
                  <small>Search the school team</small>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => exportEmployees(schoolEmployees)}
                  type="button"
                >
                  <span>
                    <Download size={17} />
                  </span>
                  <strong>Generate staff report</strong>
                  <small>Download a CSV directory</small>
                  <ArrowRight size={14} />
                </button>
              </div>
            </section>
          )}

          <div className="people-dashboard-grid">
            <DistributionList
              title="Staff distribution by department"
              items={schoolDepartments.map((department) => ({
                label: department.name,
                count: schoolEmployees.filter(
                  (person) =>
                    person.departmentId === department.id &&
                    person.status === "Active",
                ).length,
              }))}
            />
            <DistributionList
              title="Employment type"
              items={employmentTypes
                .map((type) => ({
                  label: type,
                  count: schoolEmployees.filter(
                    (person) => person.employmentType === type,
                  ).length,
                }))
                .filter((item) => item.count > 0)}
            />
            <DistributionList
              title="Teacher subjects"
              items={Array.from(
                new Set(
                  teachers.flatMap((teacher) =>
                    teacher.assignedSubjects.length
                      ? teacher.assignedSubjects
                      : teacher.qualifiedSubjects,
                  ),
                ),
              )
                .map((subject) => ({
                  label: subject,
                  count: teachers.filter(
                    (teacher) =>
                      teacher.assignedSubjects.includes(subject) ||
                      teacher.qualifiedSubjects.includes(subject),
                  ).length,
                }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 6)}
            />
            <section className="people-panel">
              <header className="people-panel-heading">
                <div>
                  <h3>Upcoming staff events</h3>
                  <p>Key dates for your school team.</p>
                </div>
              </header>
              <div className="people-event-list">
                {upcomingEvents.map((event) => (
                  <article key={event.id}>
                    <time>
                      {new Date(`${event.date}T12:00:00`).toLocaleDateString(
                        "en-GH",
                        { day: "2-digit", month: "short", year: "numeric" },
                      )}
                    </time>
                    <span>
                      <strong>{event.title}</strong>
                      <small>{event.detail}</small>
                    </span>
                  </article>
                ))}
              </div>
            </section>
          </div>
          <div className="people-dashboard-grid">
            <section className="people-panel">
              <header className="people-panel-heading">
                <div>
                  <h3>Recent staff registrations</h3>
                  <p>Newest people records at this school.</p>
                </div>
                <button
                  className="people-text-action"
                  onClick={() => setSection("staff")}
                  type="button"
                >
                  View directory <ArrowRight size={14} />
                </button>
              </header>
              <div className="people-recent-list">
                {recentRegistrations.map((person) => (
                  <article key={person.id}>
                    <PeopleAvatar person={person} />
                    <span>
                      <strong>{fullEmployeeName(person)}</strong>
                      <small>
                        {person.jobTitle} ·{" "}
                        {departmentName(
                          departments,
                          schoolId,
                          person.departmentId,
                        )}
                      </small>
                    </span>
                    <span className={statusClass(person.status)}>
                      {person.status}
                    </span>
                  </article>
                ))}
                {!recentRegistrations.length && (
                  <p className="people-muted">No recent staff registrations.</p>
                )}
              </div>
            </section>
            <section className="people-panel">
              <header className="people-panel-heading">
                <div>
                  <h3>Recent administrative activity</h3>
                  <p>Changes made in this demonstration session.</p>
                </div>
              </header>
              <div className="people-activity-list">
                {schoolActivities.slice(0, 5).map((event) => (
                  <article key={event.id}>
                    <span className="people-activity-avatar">
                      {event.actor
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <p>
                      <strong>{event.actor}</strong> {event.action}
                      <small>{event.date}</small>
                    </p>
                  </article>
                ))}
                {!schoolActivities.length && (
                  <p className="people-muted">No activity recorded yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
      {(section === "teachers" || section === "staff") &&
        renderDirectory(section === "teachers" ? "teacher" : "staff")}
      {section === "guardians" && (
        <GuardianDirectory
          canManage={canManage}
          onAdd={() => {
            setGuardianToEdit(undefined);
            setGuardianFormOpen(true);
          }}
          onEdit={(guardian) => {
            setGuardianToEdit(guardian);
            setGuardianFormOpen(true);
          }}
          schoolId={schoolId}
        />
      )}
      {section === "departments" && (
        <DepartmentManager
          actor={actor}
          canManage={canManage}
          schoolId={schoolId}
        />
      )}
      {section === "assignments" && (
        <AssignmentManager
          actor={actor}
          canManage={canManage}
          schoolId={schoolId}
        />
      )}
      {section === "lifecycle" && (
        <LifecycleManager
          actor={actor}
          canManage={canManage}
          schoolId={schoolId}
        />
      )}

      {editingEmployee && (
        <EmployeeForm
          departments={departments}
          kind={employeeKind}
          onClose={() => setEditingEmployee(undefined)}
          onSave={handleSaveEmployee}
          person={editingEmployee}
          schoolId={schoolId}
        />
      )}
      {viewingEmployee && (
        <EmployeeProfile
          assignments={assignments}
          department={departmentName(
            departments,
            schoolId,
            viewingEmployee.departmentId,
          )}
          onClose={() => setViewingEmployee(undefined)}
          person={viewingEmployee}
        />
      )}
      {guardianFormOpen && (
        <GuardianForm
          guardian={guardianToEdit}
          onClose={() => setGuardianFormOpen(false)}
          onSave={(input) => {
            if (guardianToEdit) {
              updateGuardian(
                schoolId,
                guardianToEdit.studentId,
                guardianToEdit.id,
                input,
                actor,
              );
            } else {
              addGuardian({ ...input, schoolId }, actor);
            }
            setGuardianFormOpen(false);
          }}
          students={linkedStudents}
        />
      )}
    </div>
  );
}
