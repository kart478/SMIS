"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import type { DemoSchool, RoleId, WorkspaceViewId } from "./workspace-model";
import { useAcademicManagement } from "./academic-management-store";
import { useStudentManagement } from "./student-management-store";
import { useTeachingOperations } from "./teaching-operations-store";
import type { AttendanceStatus } from "./teaching-operations-model";

type TeachingTab = "attendance" | "timetable" | "assignments" | "assessments" | "results";
type ModalType = "homework" | "assessment";

interface TeachingOperationsProps {
  activeView: WorkspaceViewId;
  role: RoleId;
  school: DemoSchool;
  onNavigate: (view: WorkspaceViewId) => void;
}

function tabForView(view: WorkspaceViewId): TeachingTab {
  if (view === "timetable") return "timetable";
  if (view === "assignments") return "assignments";
  if (view === "exams") return "assessments";
  if (view === "results" || view === "my-learning") return "results";
  return "attendance";
}

function canEdit(role: RoleId) {
  return role === "school_owner" || role === "school_administrator" ||
    role === "headteacher" || role === "teacher";
}

function displayDate(value: string) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(`${value}T12:00:00`));
}

export function TeachingOperationsModule({
  activeView,
  role,
  school,
  onNavigate,
}: TeachingOperationsProps) {
  const academic = useAcademicManagement();
  const { students } = useStudentManagement();
  const teaching = useTeachingOperations();
  const [tab, setTab] = useState<TeachingTab>(tabForView(activeView));
  const [search, setSearch] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState("2026-12-25");
  const [modal, setModal] = useState<ModalType | undefined>();
  const [error, setError] = useState("");
  const editable = canEdit(role);

  useEffect(() => setTab(tabForView(activeView)), [activeView]);

  const schoolClasses = useMemo(
    () => academic.classes.filter((record) =>
      record.schoolId === school.id && record.status === "active"),
    [academic.classes, school.id],
  );
  const schoolSubjects = useMemo(
    () => academic.subjects.filter((record) =>
      record.schoolId === school.id && record.status === "active"),
    [academic.subjects, school.id],
  );

  useEffect(() => {
    if (!selectedClassId && schoolClasses[0]) setSelectedClassId(schoolClasses[0].id);
  }, [schoolClasses, selectedClassId]);

  const classStudents = students.filter((student) =>
    student.schoolId === school.id &&
    student.classId === selectedClassId &&
    student.status !== "transferred" &&
    student.status !== "withdrawn" &&
    student.status !== "archived",
  );
  const filteredStudents = classStudents.filter((student) =>
    `${student.firstName} ${student.middleName} ${student.surname}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const selectedClass = schoolClasses.find((record) => record.id === selectedClassId);

  function navigateTab(nextTab: TeachingTab) {
    setTab(nextTab);
    setSearch("");
  }

  function saveHomework(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      teaching.saveHomework(school.id, {
        classId: String(form.get("classId")),
        subjectId: String(form.get("subjectId")),
        teacherId: String(form.get("teacherId") || "emp-1"),
        title: String(form.get("title")),
        instructions: String(form.get("instructions")),
        assignedDate: String(form.get("assignedDate")),
        dueDate: String(form.get("dueDate")),
        status: "published",
      });
      setModal(undefined);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save homework.");
    }
  }

  function saveAssessment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      teaching.saveAssessment(school.id, {
        classId: String(form.get("classId")),
        subjectId: String(form.get("subjectId")),
        teacherId: "emp-1",
        title: String(form.get("title")),
        type: String(form.get("type")) as "Class exercise" | "Assignment" | "Test" | "Examination",
        date: String(form.get("date")),
        totalMarks: Number(form.get("totalMarks")),
        status: "scheduled",
      });
      setModal(undefined);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save assessment.");
    }
  }

  const tabs: { id: TeachingTab; label: string; icon: typeof ClipboardCheck }[] = [
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "timetable", label: "Timetable", icon: CalendarDays },
    { id: "assignments", label: "Assignments", icon: ClipboardList },
    { id: "assessments", label: "Assessments", icon: FileText },
    { id: "results", label: "Results", icon: Users },
  ];

  return (
    <section className="teaching-module">
      <header className="academic-module-header">
        <div>
          <p className="academic-eyebrow">Teaching operations</p>
          <h1>{selectedClass?.name ?? "Academic workspace"}</h1>
          <p>Attendance, timetables, classwork and academic progress.</p>
        </div>
        {editable && tab !== "timetable" && tab !== "attendance" && tab !== "results" && (
          <button className="academic-primary-button" type="button" onClick={() => setModal(tab === "assignments" ? "homework" : "assessment")}>
            <Plus aria-hidden="true" size={16} />
            {tab === "assignments" ? "Create assignment" : "Schedule assessment"}
          </button>
        )}
      </header>

      <nav className="academic-tabs" aria-label="Teaching sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            className={tab === id ? "is-active" : ""}
            onClick={() => navigateTab(id)}
            key={id}
          >
            <Icon aria-hidden="true" size={16} />
            {label}
          </button>
        ))}
      </nav>

      {tab === "attendance" && (
        <div className="teaching-panel">
          <div className="academic-toolbar">
            <div className="academic-search">
              <Search aria-hidden="true" size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" />
            </div>
            <label className="teaching-inline-field">
              Class
              <select value={selectedClassId} onChange={(event) => setSelectedClassId(event.target.value)}>
                {schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}
              </select>
            </label>
            <label className="teaching-inline-field">
              Date
              <input type="date" value={attendanceDate} onChange={(event) => setAttendanceDate(event.target.value)} />
            </label>
          </div>
          <div className="teaching-table-wrap">
            <table className="teaching-table">
              <thead><tr><th>Student</th><th>Admission no.</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const record = teaching.attendance.find((item) =>
                    item.schoolId === school.id &&
                    item.classId === selectedClassId &&
                    item.studentId === student.id &&
                    item.date === attendanceDate,
                  );
                  const status = record?.status ?? "present";
                  return (
                    <tr key={student.id}>
                      <td><strong>{[student.firstName, student.middleName, student.surname].filter(Boolean).join(" ")}</strong></td>
                      <td>{student.admissionNumber}</td>
                      <td><span className={`attendance-status attendance-status--${status}`}>{status}</span></td>
                      <td>
                        {editable ? (
                          <div className="attendance-actions">
                            {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map((nextStatus) => (
                              <button
                                type="button"
                                className={status === nextStatus ? "is-active" : ""}
                                onClick={() => teaching.setAttendanceStatus(school.id, selectedClassId, student.id, attendanceDate, nextStatus)}
                                key={nextStatus}
                              >
                                {nextStatus === "present" ? <Check aria-hidden="true" size={13} /> : null}
                                {nextStatus}
                              </button>
                            ))}
                          </div>
                        ) : <span className="teaching-readonly">View only</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "timetable" && (
        <div className="teaching-panel">
          <div className="teaching-day-grid">
            {(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const).map((day) => {
              const entries = teaching.timetable.filter((entry) =>
                entry.schoolId === school.id &&
                entry.classId === selectedClassId &&
                entry.day === day,
              );
              return (
                <article className="teaching-day-card" key={day}>
                  <h3>{day}</h3>
                  {entries.length ? entries.map((entry) => {
                    const subject = schoolSubjects.find((item) => item.id === entry.subjectId);
                    return (
                      <div className="teaching-period" key={entry.id}>
                        <span><Clock3 aria-hidden="true" size={14} /> {entry.startTime}–{entry.endTime}</span>
                        <strong>{subject?.name ?? "Subject"}</strong>
                        <small>{entry.room} · Period {entry.period}</small>
                      </div>
                    );
                  }) : <p className="teaching-empty">No lessons scheduled</p>}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === "assignments" && (
        <div className="teaching-card-grid">
          {teaching.homework.filter((item) => item.schoolId === school.id).map((item) => {
            const subject = schoolSubjects.find((record) => record.id === item.subjectId);
            const classRecord = schoolClasses.find((record) => record.id === item.classId);
            return (
              <article className="teaching-work-card" key={item.id}>
                <span className={`teaching-status teaching-status--${item.status}`}>{item.status}</span>
                <h3>{item.title}</h3>
                <p>{item.instructions}</p>
                <dl>
                  <div><dt>Class</dt><dd>{classRecord?.name ?? "Class"}</dd></div>
                  <div><dt>Subject</dt><dd>{subject?.name ?? "Subject"}</dd></div>
                  <div><dt>Due</dt><dd>{displayDate(item.dueDate)}</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
      )}

      {tab === "assessments" && (
        <div className="teaching-table-wrap">
          <table className="teaching-table">
            <thead><tr><th>Assessment</th><th>Class</th><th>Subject</th><th>Date</th><th>Marks</th><th>Status</th></tr></thead>
            <tbody>
              {teaching.assessments.filter((item) => item.schoolId === school.id).map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.title}</strong><small className="teaching-cell-subtitle">{item.type}</small></td>
                  <td>{schoolClasses.find((record) => record.id === item.classId)?.name ?? "Class"}</td>
                  <td>{schoolSubjects.find((record) => record.id === item.subjectId)?.name ?? "Subject"}</td>
                  <td>{displayDate(item.date)}</td>
                  <td>{item.totalMarks}</td>
                  <td><span className="teaching-status">{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "results" && (
        <div className="teaching-results">
          <div className="teaching-results-summary">
            <div><span>Subject entries</span><strong>{teaching.scores.filter((item) => item.schoolId === school.id).length}</strong></div>
            <div><span>Completed assessments</span><strong>{teaching.assessments.filter((item) => item.schoolId === school.id && item.status === "completed").length}</strong></div>
            <div><span>Awaiting entry</span><strong>{teaching.assessments.filter((item) => item.schoolId === school.id && item.status === "scheduled").length}</strong></div>
          </div>
          <div className="teaching-table-wrap">
            <table className="teaching-table">
              <thead><tr><th>Student</th><th>Assessment</th><th>Marks</th><th>Comment</th></tr></thead>
              <tbody>
                {teaching.scores.filter((item) => item.schoolId === school.id).map((score) => {
                  const student = students.find((record) => record.id === score.studentId);
                  const assessment = teaching.assessments.find((record) => record.id === score.assessmentId);
                  return (
                    <tr key={score.id}>
                      <td><strong>{student ? [student.firstName, student.middleName, student.surname].filter(Boolean).join(" ") : "Student"}</strong></td>
                      <td>{assessment?.title ?? "Assessment"}</td>
                      <td>{editable && assessment ? (
                        <input
                          aria-label={`Marks for ${student?.firstName ?? "student"}`}
                          className="teaching-score-input"
                          type="number"
                          min={0}
                          max={assessment.totalMarks}
                          value={score.marks}
                          onChange={(event) => teaching.saveScore(school.id, assessment.id, score.studentId, Number(event.target.value))}
                        />
                      ) : `${score.marks}/${assessment?.totalMarks ?? 100}`}</td>
                      <td>{score.comment || "No comment"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <div className="academic-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(undefined)}>
          <div className="academic-modal" role="dialog" aria-modal="true">
            <header>
              <div><p className="academic-eyebrow">Teaching operations</p><h2>{modal === "homework" ? "Create homework" : "Schedule assessment"}</h2></div>
              <button type="button" aria-label="Close" onClick={() => setModal(undefined)}><X aria-hidden="true" size={18} /></button>
            </header>
            <form onSubmit={modal === "homework" ? saveHomework : saveAssessment}>
              {error && <p className="academic-form-error">{error}</p>}
              <div className="academic-form-grid">
                <label>Title<input name="title" required /></label>
                {modal === "homework" ? (
                  <>
                    <label>Instructions<textarea name="instructions" required /></label>
                    <label>Assigned date<input name="assignedDate" type="date" defaultValue="2026-12-25" required /></label>
                    <label>Due date<input name="dueDate" type="date" defaultValue="2026-12-28" required /></label>
                  </>
                ) : (
                  <>
                    <label>Assessment type<select name="type"><option>Class exercise</option><option>Assignment</option><option>Test</option><option>Examination</option></select></label>
                    <label>Date<input name="date" type="date" defaultValue="2026-12-30" required /></label>
                    <label>Total marks<input name="totalMarks" type="number" min={1} defaultValue={50} required /></label>
                  </>
                )}
                <label>Class<select name="classId" defaultValue={selectedClassId}>{schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}</select></label>
                <label>Subject<select name="subjectId">{schoolSubjects.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}</select></label>
              </div>
              <footer><button type="button" className="academic-secondary-button" onClick={() => setModal(undefined)}>Cancel</button><button type="submit" className="academic-primary-button">{modal === "homework" ? "Publish homework" : "Schedule assessment"}</button></footer>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
