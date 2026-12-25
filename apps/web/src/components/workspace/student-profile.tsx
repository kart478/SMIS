"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  History,
  Pencil,
  Wallet,
} from "lucide-react";
import {
  formatDate,
  getStudentFullName,
  type StudentRecord,
} from "./student-management-model";
import { useStudentManagement } from "./student-management-store";
import { useAttendanceManagement } from "./attendance-management-store";
import {
  FeedbackMessage,
  StudentAvatar,
  StudentButton,
  StudentField,
  StudentModal,
  StudentStatusBadge,
} from "./student-management-ui";

type ProfileTab =
  | "personal"
  | "academic"
  | "guardians"
  | "documents"
  | "history"
  | "learning"
  | "financial";

const profileTabs: {
  id: ProfileTab;
  label: string;
  icon: typeof FileText;
  restricted?: boolean;
}[] = [
  { id: "personal", label: "Personal information", icon: FileText },
  { id: "academic", label: "Academic information", icon: GraduationCap },
  {
    id: "guardians",
    label: "Guardians",
    icon: HeartHandshake,
    restricted: true,
  },
  { id: "documents", label: "Documents", icon: FileCheck2, restricted: true },
  { id: "history", label: "Student history", icon: History },
  { id: "learning", label: "Academic records", icon: CalendarDays },
  {
    id: "financial",
    label: "Financial overview",
    icon: Wallet,
    restricted: true,
  },
];

export function StudentProfile({
  student,
  role,
  canManage,
  onBack,
}: {
  student: StudentRecord;
  role: "school_owner" | "school_administrator" | "headteacher" | "teacher";
  canManage: boolean;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("personal");
  const [editing, setEditing] = useState(false);
  const attendance = useAttendanceManagement();
  const studentAttendance = attendance.records.filter(
    (record) =>
      record.schoolId === student.schoolId &&
      record.personType === "student" &&
      record.personId === student.id,
  );
  const presentDays = studentAttendance.filter((record) => record.status === "present").length;
  const absentDays = studentAttendance.filter((record) => record.status === "absent").length;
  const lateDays = studentAttendance.filter((record) => record.status === "late").length;
  const excusedDays = studentAttendance.filter((record) => record.status === "excused").length;
  const attendancePercent = studentAttendance.length
    ? Math.round(((presentDays + lateDays + excusedDays) / studentAttendance.length) * 100)
    : 0;
  const teacherView = role === "teacher";
  const visibleTabs = profileTabs.filter(
    (tab) => !teacherView || !tab.restricted,
  );
  const active = visibleTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : "personal";

  return (
    <div className="student-management-page student-profile-page">
      <button className="student-back-link" onClick={onBack} type="button">
        <ArrowLeft aria-hidden="true" size={16} />
        Back to student directory
      </button>
      <section className="student-profile-header">
        <StudentAvatar
          firstName={student.firstName}
          size="large"
          surname={student.surname}
        />
        <div className="student-profile-identity">
          <p>STUDENT PROFILE</p>
          <h2>{getStudentFullName(student)}</h2>
          <span>
            Admission number <strong>{student.admissionNumber}</strong>
          </span>
          <div className="student-profile-badges">
            <StudentStatusBadge status={student.status} />
            {student.className !== "Awaiting placement" && (
              <span className="student-class-badge">{student.className}</span>
            )}
          </div>
        </div>
        <div className="student-profile-header-side">
          <span>Admission date</span>
          <strong>{formatDate(student.admissionDate)}</strong>
          {canManage && (
            <StudentButton
              icon="left"
              onClick={() => setEditing(true)}
              type="button"
              variant="secondary"
            >
              <Pencil aria-hidden="true" size={14} /> Edit profile
            </StudentButton>
          )}
        </div>
      </section>

      <nav
        aria-label="Student profile sections"
        className="student-profile-tabs"
      >
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button
            aria-current={active === id ? "page" : undefined}
            className={active === id ? "is-active" : ""}
            key={id}
            onClick={() => setActiveTab(id)}
            type="button"
          >
            <Icon aria-hidden="true" size={15} />
            {label}
          </button>
        ))}
      </nav>

      <section className="student-profile-content">
        {active === "personal" && (
          <div className="student-profile-grid">
            <ProfileCard title="Personal information">
              <ProfileValue
                label="Full name"
                value={getStudentFullName(student)}
              />
              <ProfileValue
                label="Date of birth"
                value={formatDate(student.dateOfBirth)}
              />
              <ProfileValue label="Gender" value={student.gender} />
              <ProfileValue label="Nationality" value={student.nationality} />
              {!teacherView && (
                <ProfileValue
                  label="Residential address"
                  value={student.address}
                />
              )}
            </ProfileCard>
            <ProfileCard title="Admission details">
              <ProfileValue
                label="Admission number"
                value={student.admissionNumber}
              />
              <ProfileValue
                label="Admission date"
                value={formatDate(student.admissionDate)}
              />
              <ProfileValue
                label="Admission period"
                value={`${student.admissionTerm} · ${student.admissionYear}`}
              />
              <ProfileValue
                label="Current status"
                value={student.status.replaceAll("_", " ")}
              />
              {!teacherView && (
                <ProfileValue
                  label="Previous school"
                  value={student.previousSchool || "Not recorded"}
                />
              )}
            </ProfileCard>
          </div>
        )}

        {active === "academic" && (
          <div className="student-profile-grid">
            <ProfileCard title="Current placement">
              <ProfileValue label="Education level" value={student.level} />
              <ProfileValue label="Current class" value={student.className} />
              <ProfileValue
                label="Academic year"
                value={student.academicYear}
              />
              <ProfileValue label="Current term" value={student.currentTerm} />
              <ProfileValue
                label="Previous class"
                value={student.previousClass || "Not recorded"}
              />
            </ProfileCard>
            <ProfileCard title="Class history">
              {student.classHistory.length ? (
                <div className="student-history-list">
                  {[...student.classHistory]
                    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
                    .map((entry) => (
                      <div className="student-history-row" key={entry.id}>
                        <span className="student-history-marker" />
                        <div>
                          <strong>{entry.className}</strong>
                          <p>
                            {entry.academicYear} · {entry.term} ·{" "}
                            {entry.changeType}
                          </p>
                          <small>
                            {formatDate(entry.startedAt)}
                            {entry.endedAt
                              ? ` – ${formatDate(entry.endedAt)}`
                              : " – Current"}
                          </small>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="student-inline-empty">
                  No class placements recorded yet.
                </p>
              )}
            </ProfileCard>
          </div>
        )}

        {active === "guardians" && (
          <ProfileCard
            title="Parents and guardians"
            note="Primary and emergency contact designations are shown for authorised school staff."
          >
            {student.guardians.length ? (
              <div className="student-guardian-profile-grid">
                {student.guardians.map((guardian) => (
                  <article
                    className="student-guardian-profile-card"
                    key={guardian.id}
                  >
                    <span className="student-guardian-avatar">
                      {guardian.fullName.slice(0, 1)}
                    </span>
                    <div className="student-guardian-profile-copy">
                      <strong>{guardian.fullName}</strong>
                      <small>
                        {guardian.relationship}
                        {guardian.isPrimary ? " · Primary" : ""}
                      </small>
                      <a href={`tel:${guardian.phone}`}>{guardian.phone}</a>
                      {guardian.email && (
                        <a href={`mailto:${guardian.email}`}>
                          {guardian.email}
                        </a>
                      )}
                      {guardian.address && <span>{guardian.address}</span>}
                      {guardian.occupation && (
                        <span>{guardian.occupation}</span>
                      )}
                    </div>
                    <div className="guardian-designations">
                      {guardian.isPrimary && <span>Primary guardian</span>}
                      {guardian.isEmergencyContact && (
                        <span>Emergency contact</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="student-inline-empty">
                No guardian information is recorded.
              </p>
            )}
          </ProfileCard>
        )}

        {active === "documents" && (
          <ProfileCard
            note="Files selected in this prototype are held in browser memory only. Seeded sample records contain metadata, not real document files."
            title="Student documents"
          >
            {student.documents.length ? (
              <div className="student-profile-documents">
                {student.documents.map((document) => (
                  <article
                    className="student-profile-document"
                    key={document.id}
                  >
                    <span className="student-document-type-icon">
                      <FileCheck2 aria-hidden="true" size={17} />
                    </span>
                    <div>
                      <strong>{document.name}</strong>
                      <small>
                        {document.category} · Added{" "}
                        {formatDate(document.uploadedAt)}
                      </small>
                    </div>
                    <span className="student-document-state">
                      {document.status}
                    </span>
                    {document.objectUrl ? (
                      <span className="student-document-actions">
                        <a
                          href={document.objectUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          View
                        </a>
                        <a download={document.name} href={document.objectUrl}>
                          <Download aria-hidden="true" size={14} /> Download
                        </a>
                      </span>
                    ) : (
                      <span
                        className="student-file-unavailable"
                        title="Sample records contain document metadata only."
                      >
                        File unavailable
                      </span>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="student-inline-empty">
                No supporting documents have been added.
              </p>
            )}
          </ProfileCard>
        )}

        {active === "history" && (
          <ProfileCard
            title="Student history"
            note="Key changes are retained for audit and historical reporting."
          >
            {student.history.length ? (
              <div className="student-history-list">
                {[...student.history]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((event) => (
                    <div className="student-history-row" key={event.id}>
                      <span className="student-history-marker" />
                      <div>
                        <strong>{event.title}</strong>
                        <p>{event.detail}</p>
                        <small>
                          {formatDate(event.date)} · {event.actor}
                        </small>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="student-inline-empty">
                No student history is available.
              </p>
            )}
          </ProfileCard>
        )}

        {active === "learning" && (
          <div className="student-placeholder-grid">
            <ProfileCard title="Attendance summary">
              <ProfileValue label="Sessions recorded" value={String(studentAttendance.length)} />
              <ProfileValue label="Present" value={String(presentDays)} />
              <ProfileValue label="Absent" value={String(absentDays)} />
              <ProfileValue label="Late" value={String(lateDays)} />
              <ProfileValue label="Excused" value={String(excusedDays)} />
              <ProfileValue label="Attendance percentage" value={`${attendancePercent}%`} />
            </ProfileCard>
            <FutureModuleCard
              icon={GraduationCap}
              title="Assessment results"
              description="Assessment marks, result comments, and term report cards are not connected in this phase."
            />
            <FutureModuleCard
              icon={FileText}
              title="Assignments"
              description="Homework and assignment progress will be available from the learning modules."
            />
          </div>
        )}

        {active === "financial" && (
          <div className="student-placeholder-grid">
            <FutureModuleCard
              icon={Wallet}
              title="Fee balances"
              description="Fee balances, invoices, verified payments, and receipts are not connected in this phase."
            />
            <FutureModuleCard
              icon={FileText}
              title="Invoices and receipts"
              description="Financial records will be available through the authorised finance module."
            />
          </div>
        )}
      </section>

      {editing && (
        <StudentProfileEditModal
          onClose={() => setEditing(false)}
          student={student}
        />
      )}
    </div>
  );
}

function ProfileCard({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="student-profile-card">
      <header>
        <h3>{title}</h3>
        {note && <p>{note}</p>}
      </header>
      <div className="student-profile-card-body">{children}</div>
    </section>
  );
}

function ProfileValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="student-profile-value">
      <small>{label}</small>
      <strong>{value || "Not recorded"}</strong>
    </div>
  );
}

function FutureModuleCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof CalendarDays;
  title: string;
  description: string;
}) {
  return (
    <article className="student-future-module">
      <span>
        <Icon aria-hidden="true" size={18} />
      </span>
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <small>Future module</small>
    </article>
  );
}

function StudentProfileEditModal({
  student,
  onClose,
}: {
  student: StudentRecord;
  onClose: () => void;
}) {
  const { updateStudent } = useStudentManagement();
  const [firstName, setFirstName] = useState(student.firstName);
  const [middleName, setMiddleName] = useState(student.middleName);
  const [surname, setSurname] = useState(student.surname);
  const [dateOfBirth, setDateOfBirth] = useState(student.dateOfBirth);
  const [nationality, setNationality] = useState(student.nationality);
  const [address, setAddress] = useState(student.address);
  const [previousSchool, setPreviousSchool] = useState(student.previousSchool);
  const [notes, setNotes] = useState(student.notes);
  const [error, setError] = useState("");

  function save() {
    if (!firstName.trim() || !surname.trim() || !dateOfBirth) {
      setError("First name, surname, and date of birth are required.");
      return;
    }
    updateStudent(
      student.schoolId,
      student.id,
      {
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        surname: surname.trim(),
        dateOfBirth,
        nationality: nationality.trim(),
        address: address.trim(),
        previousSchool: previousSchool.trim(),
        notes: notes.trim(),
      },
      "Esi Boateng · School administrator",
    );
    onClose();
  }

  return (
    <StudentModal
      description="Changes are recorded in the student's history."
      onClose={onClose}
      size="wide"
      title="Edit student profile"
    >
      <div className="student-form-grid">
        <StudentField label="First name" name="edit-first-name" required>
          <input
            id="edit-first-name"
            onChange={(event) => setFirstName(event.target.value)}
            value={firstName}
          />
        </StudentField>
        <StudentField label="Middle name" name="edit-middle-name">
          <input
            id="edit-middle-name"
            onChange={(event) => setMiddleName(event.target.value)}
            value={middleName}
          />
        </StudentField>
        <StudentField label="Surname" name="edit-surname" required>
          <input
            id="edit-surname"
            onChange={(event) => setSurname(event.target.value)}
            value={surname}
          />
        </StudentField>
        <StudentField label="Date of birth" name="edit-dob" required>
          <input
            id="edit-dob"
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setDateOfBirth(event.target.value)}
            type="date"
            value={dateOfBirth}
          />
        </StudentField>
        <StudentField label="Nationality" name="edit-nationality">
          <input
            id="edit-nationality"
            onChange={(event) => setNationality(event.target.value)}
            value={nationality}
          />
        </StudentField>
        <StudentField label="Previous school" name="edit-previous-school">
          <input
            id="edit-previous-school"
            onChange={(event) => setPreviousSchool(event.target.value)}
            value={previousSchool}
          />
        </StudentField>
        <StudentField label="Residential address" name="edit-address">
          <textarea
            id="edit-address"
            onChange={(event) => setAddress(event.target.value)}
            rows={2}
            value={address}
          />
        </StudentField>
        <StudentField label="Administrative notes" name="edit-notes">
          <textarea
            id="edit-notes"
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            value={notes}
          />
        </StudentField>
      </div>
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      <div className="student-modal-actions">
        <StudentButton onClick={onClose} type="button" variant="secondary">
          Cancel
        </StudentButton>
        <StudentButton onClick={save} type="button">
          Save profile
        </StudentButton>
      </div>
    </StudentModal>
  );
}
