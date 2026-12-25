"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Archive,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Filter,
  GraduationCap,
  Layers3,
  Plus,
  Search,
  Trash2,
  UserRoundCheck,
  Users,
  X,
} from "lucide-react";
import type { DemoSchool, RoleId, WorkspaceViewId } from "./workspace-model";
import { useStudentManagement } from "./student-management-store";
import { usePeopleManagement } from "./people-management-store";
import { useAcademicManagement } from "./academic-management-store";
import {
  GHANA_GRADES,
  type AcademicAssignment,
  type AcademicClass,
  type AcademicSubject,
  type AcademicTerm,
  type AcademicYear,
  type CalendarEvent,
  type CurriculumConfiguration,
  type EducationalLevel,
} from "./academic-management-model";
import { StudentModal } from "./student-management-ui";

type AcademicTab =
  | "overview"
  | "classes"
  | "subjects"
  | "curriculum"
  | "assignments"
  | "calendar"
  | "reports";

type ModalType =
  | "year"
  | "term"
  | "class"
  | "subject"
  | "curriculum"
  | "assignment"
  | "event";

interface AcademicManagementProps {
  activeView: WorkspaceViewId;
  actor: string;
  role: RoleId;
  school: DemoSchool;
  onNavigate: (view: WorkspaceViewId) => void;
}

function tabForView(view: WorkspaceViewId): AcademicTab {
  if (view === "subjects") return "subjects";
  if (view === "curriculum") return "curriculum";
  if (view === "calendar") return "calendar";
  if (view === "academic-reports") return "reports";
  if (view === "assignments" || view === "my-classes") return "assignments";
  if (view === "classes") return "classes";
  return "overview";
}

function canConfigure(role: RoleId) {
  return (
    role === "school_owner" ||
    role === "school_administrator" ||
    role === "headteacher"
  );
}

function formatDate(value: string) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(`${value}T12:00:00`));
}

function employeeName(
  employees: ReturnType<typeof usePeopleManagement>["employees"],
  employeeId: string,
) {
  const employee = employees.find((person) => person.id === employeeId);
  return employee
    ? [employee.firstName, employee.middleName, employee.surname]
        .filter(Boolean)
        .join(" ")
    : "Unassigned";
}

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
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

function statusClass(status: string) {
  return `academic-status academic-status--${status
    .toLowerCase()
    .replaceAll(" ", "-")}`;
}

export function AcademicManagementModule({
  activeView,
  actor,
  role,
  school,
  onNavigate,
}: AcademicManagementProps) {
  const {
    students,
  } = useStudentManagement();
  const { employees } = usePeopleManagement();
  const academic = useAcademicManagement();
  const [tab, setTab] = useState<AcademicTab>(tabForView(activeView));
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [modal, setModal] = useState<
    | { type: ModalType; id?: string }
    | undefined
  >();
  const [error, setError] = useState("");
  const [calendarMode, setCalendarMode] = useState<"month" | "week" | "list">(
    "month",
  );
  const [calendarCategory, setCalendarCategory] = useState("all");
  const [month, setMonth] = useState("2026-12");
  const editable = canConfigure(role);

  useEffect(() => {
    setTab(tabForView(activeView));
  }, [activeView]);

  const schoolYears = academic.academicYears.filter(
    (year) => year.schoolId === school.id,
  );
  const schoolTerms = academic.terms.filter(
    (term) => term.schoolId === school.id,
  );
  const schoolClasses = academic.classes.filter(
    (record) => record.schoolId === school.id && record.status === "active",
  );
  const schoolSubjects = academic.subjects.filter(
    (subject) =>
      subject.schoolId === school.id && subject.status === "active",
  );
  const schoolCurriculum = academic.curriculum.filter(
    (record) => record.schoolId === school.id,
  );
  const schoolAssignments = academic.assignments.filter(
    (assignment) =>
      assignment.schoolId === school.id &&
      (role !== "teacher" ||
        assignment.teacherId ===
          employees.find(
            (person) =>
              person.schoolId === school.id &&
              person.kind === "teacher" &&
              [person.firstName, person.middleName, person.surname]
                .filter(Boolean)
                .join(" ") === actor,
          )?.id),
  );
  const schoolEvents = academic.calendarEvents.filter(
    (event) => event.schoolId === school.id,
  );
  const activeYear =
    schoolYears.find((year) => year.isActive) ?? schoolYears[0];
  const activeTerm =
    schoolTerms.find(
      (term) =>
        term.academicYearId === activeYear?.id && term.status === "active",
    ) ?? schoolTerms.find((term) => term.academicYearId === activeYear?.id);

  const schoolStudents = students.filter(
    (student) =>
      student.schoolId === school.id &&
      student.status !== "transferred" &&
      student.status !== "withdrawn" &&
      student.status !== "archived",
  );

  function navigateTab(nextTab: AcademicTab) {
    setTab(nextTab);
    setSearch("");
  }

  function closeModal() {
    setModal(undefined);
    setError("");
  }

  function saveModal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal) return;
    const form = new FormData(event.currentTarget);
    try {
      if (modal.type === "year") {
        academic.saveAcademicYear(school.id, {
          id: modal.id,
          name: String(form.get("name") ?? ""),
          openingDate: String(form.get("openingDate") ?? ""),
          closingDate: String(form.get("closingDate") ?? ""),
          status: String(form.get("status")) as AcademicYear["status"],
        });
      }
      if (modal.type === "term") {
        academic.saveTerm(school.id, {
          id: modal.id,
          academicYearId: String(form.get("academicYearId") ?? ""),
          name: String(form.get("name")) as AcademicTerm["name"],
          openingDate: String(form.get("openingDate") ?? ""),
          closingDate: String(form.get("closingDate") ?? ""),
          vacationDate: String(form.get("vacationDate") ?? ""),
          reopeningDate: String(form.get("reopeningDate") ?? ""),
          status: String(form.get("status")) as AcademicTerm["status"],
        });
      }
      if (modal.type === "class") {
        academic.saveClass(school.id, {
          id: modal.id,
          academicYearId: String(form.get("academicYearId") ?? ""),
          name: String(form.get("name") ?? ""),
          grade: String(form.get("grade") ?? ""),
          level: String(form.get("level")) as EducationalLevel,
          stream: String(form.get("stream") ?? ""),
          capacity: Number(form.get("capacity") ?? 0),
          classTeacherId: String(form.get("classTeacherId") ?? ""),
          status: "active",
        });
      }
      if (modal.type === "subject") {
        academic.saveSubject(school.id, {
          id: modal.id,
          name: String(form.get("name") ?? ""),
          code: String(form.get("code") ?? ""),
          learningArea: String(form.get("learningArea") ?? ""),
          levels: form
            .getAll("levels")
            .map((value) => String(value) as EducationalLevel),
          type: String(form.get("type")) as AcademicSubject["type"],
          status: String(form.get("status")) as AcademicSubject["status"],
          classIds: form
            .getAll("classIds")
            .map((value) => String(value)),
        });
      }
      if (modal.type === "curriculum") {
        academic.saveCurriculum(school.id, {
          id: modal.id,
          academicYearId: String(form.get("academicYearId") ?? ""),
          level: String(form.get("level")) as EducationalLevel,
          category: String(form.get("category") ?? ""),
          subjectId: String(form.get("subjectId") ?? ""),
          status: String(form.get("status")) as CurriculumConfiguration["status"],
        });
      }
      if (modal.type === "assignment") {
        academic.saveAssignment(school.id, {
          id: modal.id,
          academicYearId: String(form.get("academicYearId") ?? ""),
          termId: String(form.get("termId") ?? ""),
          teacherId: String(form.get("teacherId") ?? ""),
          classId: String(form.get("classId") ?? ""),
          subjectIds: form
            .getAll("subjectIds")
            .map((value) => String(value)),
          isClassTeacher: form.get("isClassTeacher") === "on",
        });
      }
      if (modal.type === "event") {
        academic.saveCalendarEvent(school.id, {
          id: modal.id,
          academicYearId: String(form.get("academicYearId") ?? ""),
          title: String(form.get("title") ?? ""),
          description: String(form.get("description") ?? ""),
          startDate: String(form.get("startDate") ?? ""),
          endDate: String(form.get("endDate") ?? ""),
          category: String(
            form.get("category") ?? "School",
          ) as CalendarEvent["category"],
        });
      }
      closeModal();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    }
  }

  const occupancyByClass = useMemo(
    () =>
      schoolStudents.reduce<Record<string, number>>((counts, student) => {
        counts[student.className] = (counts[student.className] ?? 0) + 1;
        return counts;
      }, {}),
    [schoolStudents],
  );

  const filteredClasses = schoolClasses.filter((record) => {
    const matchesSearch =
      record.name.toLowerCase().includes(search.toLowerCase()) ||
      record.grade.toLowerCase().includes(search.toLowerCase());
    const matchesLevel =
      levelFilter === "all" || record.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  const filteredSubjects = schoolSubjects.filter((subject) => {
    const matchesSearch =
      subject.name.toLowerCase().includes(search.toLowerCase()) ||
      subject.code.toLowerCase().includes(search.toLowerCase());
    const matchesLevel =
      levelFilter === "all" ||
      subject.levels.includes(levelFilter as EducationalLevel);
    return matchesSearch && matchesLevel;
  });

  const filteredEvents = schoolEvents.filter(
    (event) =>
      (calendarCategory === "all" ||
        event.category === calendarCategory) &&
      event.title.toLowerCase().includes(search.toLowerCase()),
  );

  function exportAcademicReport() {
    downloadCsv("smis-academic-overview.csv", [
      ["Academic report", school.name],
      ["Class", "Educational level", "Students", "Capacity", "Occupancy"],
      ...schoolClasses.map((record) => [
        record.name,
        record.level,
        String(occupancyByClass[record.name] ?? 0),
        String(record.capacity),
        `${Math.round(
          ((occupancyByClass[record.name] ?? 0) / record.capacity) * 100,
        )}%`,
      ]),
    ]);
  }

  function eventModal(record?: CalendarEvent) {
    setError("");
    setModal({ type: "event", id: record?.id });
  }

  const tabs: { id: AcademicTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "classes", label: "Classes & streams" },
    { id: "subjects", label: "Subjects" },
    { id: "curriculum", label: "Curriculum" },
    { id: "assignments", label: role === "teacher" ? "My assignments" : "Assignments" },
    { id: "calendar", label: "Calendar" },
    { id: "reports", label: "Reports" },
  ];

  const visibleTabs =
    role === "teacher"
      ? tabs.filter((item) =>
          ["overview", "classes", "subjects", "assignments", "calendar", "reports"].includes(
            item.id,
          ),
        )
      : role === "accountant"
        ? tabs.filter((item) =>
            ["overview", "classes", "subjects", "calendar", "reports"].includes(
              item.id,
            ),
          )
        : tabs;

  return (
    <div className="academic-module">
      <header className="academic-page-heading">
        <div>
          <span className="academic-eyebrow">ACADEMIC MANAGEMENT</span>
          <h1>{tab === "overview" ? "Academic overview" : tabs.find((item) => item.id === tab)?.label}</h1>
          <p>
            {activeYear?.name ?? "No academic year"} ·{" "}
            {activeTerm?.name ?? "No active term"} · {school.name}
          </p>
        </div>
        {editable && (
          <button
            className="academic-primary-button"
            onClick={() => {
              if (tab === "overview") setModal({ type: "year" });
              if (tab === "classes") setModal({ type: "class" });
              if (tab === "subjects") setModal({ type: "subject" });
              if (tab === "curriculum") setModal({ type: "curriculum" });
              if (tab === "assignments") setModal({ type: "assignment" });
              if (tab === "calendar") eventModal();
              if (tab === "reports") exportAcademicReport();
            }}
            type="button"
          >
            <Plus aria-hidden="true" size={17} />
            {tab === "overview"
              ? "New academic year"
              : tab === "classes"
                ? "New class"
                : tab === "subjects"
                  ? "New subject"
                  : tab === "curriculum"
                    ? "Add curriculum"
                    : tab === "assignments"
                      ? "New assignment"
                      : tab === "calendar"
                        ? "New event"
                        : "Export report"}
          </button>
        )}
        {!editable && tab === "reports" && (
          <button
            className="academic-secondary-button"
            onClick={exportAcademicReport}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Export report
          </button>
        )}
      </header>

      <nav className="academic-tabs" aria-label="Academic sections">
        {visibleTabs.map((item) => (
          <button
            aria-current={tab === item.id ? "page" : undefined}
            className={tab === item.id ? "is-active" : ""}
            key={item.id}
            onClick={() => navigateTab(item.id)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <section className="academic-tab-panel">
          <div className="academic-stat-grid">
            <article className="academic-stat-card">
              <span><CalendarDays aria-hidden="true" size={18} /></span>
              <div><small>ACTIVE YEAR</small><strong>{activeYear?.name ?? "Not configured"}</strong><p>{formatDate(activeYear?.openingDate ?? "")} – {formatDate(activeYear?.closingDate ?? "")}</p></div>
            </article>
            <article className="academic-stat-card">
              <span><Layers3 aria-hidden="true" size={18} /></span>
              <div><small>ACTIVE TERM</small><strong>{activeTerm?.name ?? "Not configured"}</strong><p>{formatDate(activeTerm?.openingDate ?? "")} – {formatDate(activeTerm?.closingDate ?? "")}</p></div>
            </article>
            <article className="academic-stat-card">
              <span><Users aria-hidden="true" size={18} /></span>
              <div><small>ENROLMENT</small><strong>{schoolStudents.length}</strong><p>Across {schoolClasses.length} active classes</p></div>
            </article>
            <article className="academic-stat-card">
              <span><GraduationCap aria-hidden="true" size={18} /></span>
              <div><small>SUBJECTS</small><strong>{schoolSubjects.length}</strong><p>{schoolSubjects.filter((subject) => subject.type === "Compulsory").length} compulsory</p></div>
            </article>
          </div>

          <div className="academic-two-column">
            <article className="academic-card">
              <div className="academic-card-heading">
                <div><span>ACADEMIC YEARS</span><h2>Year configuration</h2></div>
                {editable && <button className="academic-icon-button" onClick={() => setModal({ type: "year" })} type="button" aria-label="Add academic year"><Plus size={16} /></button>}
              </div>
              <div className="academic-table-wrap">
                <table className="academic-table">
                  <thead><tr><th>Academic year</th><th>Dates</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {schoolYears.map((year) => (
                      <tr key={year.id}>
                        <td><strong>{year.name}</strong></td>
                        <td>{formatDate(year.openingDate)} – {formatDate(year.closingDate)}</td>
                        <td><span className={statusClass(year.status)}>{year.status}</span></td>
                        <td>{editable && <button className="academic-icon-button" aria-label={`Edit ${year.name}`} onClick={() => setModal({ type: "year", id: year.id })} type="button"><Edit3 size={15} /></button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="academic-card">
              <div className="academic-card-heading">
                <div><span>TERMS</span><h2>{activeYear?.name ?? "Academic year"} terms</h2></div>
                {editable && <button className="academic-icon-button" onClick={() => setModal({ type: "term" })} type="button" aria-label="Add term"><Plus size={16} /></button>}
              </div>
              <div className="academic-term-list">
                {schoolTerms.filter((term) => term.academicYearId === activeYear?.id).map((term) => (
                  <div className="academic-term-row" key={term.id}>
                    <span className="academic-term-marker">{term.name.charAt(0)}</span>
                    <div><strong>{term.name}</strong><small>{formatDate(term.openingDate)} – {formatDate(term.closingDate)}</small></div>
                    <span className={statusClass(term.status)}>{term.status}</span>
                    {editable && <button className="academic-icon-button" aria-label={`Edit ${term.name}`} onClick={() => setModal({ type: "term", id: term.id })} type="button"><Edit3 size={15} /></button>}
                  </div>
                ))}
              </div>
            </article>
          </div>

          <article className="academic-card">
            <div className="academic-card-heading"><div><span>UPCOMING</span><h2>Academic calendar</h2></div><button className="academic-text-button" onClick={() => navigateTab("calendar")} type="button">Open calendar <ChevronRight size={15} /></button></div>
            <div className="academic-event-strip">
              {schoolEvents.slice().sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 4).map((event) => (
                <div className="academic-event-chip" key={event.id}>
                  <span>{new Date(`${event.startDate}T12:00:00`).getDate()}</span>
                  <div><small>{new Intl.DateTimeFormat("en-GH", { month: "short" }).format(new Date(`${event.startDate}T12:00:00`))}</small><strong>{event.title}</strong><p>{event.category}</p></div>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {tab === "classes" && (
        <section className="academic-tab-panel">
          <div className="academic-toolbar">
            <label className="academic-search">
              <Search aria-hidden="true" size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search classes" />
            </label>
            <label className="academic-filter">
              <Filter aria-hidden="true" size={15} />
              <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}>
                <option value="all">All levels</option>
                <option value="KG">KG</option>
                <option value="Primary">Primary</option>
                <option value="JHS">JHS</option>
              </select>
            </label>
          </div>
          <article className="academic-card">
            <div className="academic-card-heading">
              <div><span>CLASS REGISTER</span><h2>{filteredClasses.length} active classes</h2></div>
              {editable && <button className="academic-text-button" onClick={() => setModal({ type: "class" })} type="button"><Plus size={15} /> Add class</button>}
            </div>
            <div className="academic-table-wrap">
              <table className="academic-table academic-table--classes">
                <thead><tr><th>Class</th><th>Level</th><th>Stream</th><th>Class teacher</th><th>Occupancy</th><th></th></tr></thead>
                <tbody>
                  {filteredClasses.map((record) => {
                    const count = occupancyByClass[record.name] ?? 0;
                    const percent = record.capacity ? Math.round((count / record.capacity) * 100) : 0;
                    return (
                      <tr key={record.id}>
                        <td><strong>{record.name}</strong><small>{record.academicYearId === activeYear?.id ? "Current year" : "Academic year record"}</small></td>
                        <td>{record.level}</td>
                        <td>{record.stream || "No stream"}</td>
                        <td>{employeeName(employees, record.classTeacherId)}</td>
                        <td>
                          <div className="academic-occupancy"><strong>{count}/{record.capacity}</strong><span><i style={{ width: `${Math.min(percent, 100)}%` }} /></span><small>{percent}%</small></div>
                        </td>
                        <td>
                          {editable && (
                            <div className="academic-row-actions">
                              <button className="academic-icon-button" aria-label={`Edit ${record.name}`} onClick={() => setModal({ type: "class", id: record.id })} type="button"><Edit3 size={15} /></button>
                              <button className="academic-icon-button academic-icon-button--danger" aria-label={`Archive ${record.name}`} onClick={() => {
                                if (window.confirm(`Archive ${record.name}? Historical student records will be preserved.`)) academic.archiveClass(school.id, record.id);
                              }} type="button"><Archive size={15} /></button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredClasses.length === 0 && <div className="academic-empty"><GraduationCap size={28} /><strong>No classes found</strong><p>Adjust your search or add a class for this academic year.</p></div>}
            </div>
          </article>
        </section>
      )}

      {tab === "subjects" && (
        <section className="academic-tab-panel">
          <div className="academic-toolbar">
            <label className="academic-search"><Search aria-hidden="true" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject name or code" /></label>
            <label className="academic-filter"><Filter aria-hidden="true" size={15} /><select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}><option value="all">All levels</option><option value="KG">KG</option><option value="Primary">Primary</option><option value="JHS">JHS</option></select></label>
          </div>
          <article className="academic-card">
            <div className="academic-card-heading"><div><span>SUBJECT CATALOGUE</span><h2>{filteredSubjects.length} subjects</h2></div>{editable && <button className="academic-text-button" onClick={() => setModal({ type: "subject" })} type="button"><Plus size={15} /> Add subject</button>}</div>
            <div className="academic-table-wrap">
              <table className="academic-table">
                <thead><tr><th>Subject</th><th>Code</th><th>Learning area</th><th>Levels</th><th>Requirement</th><th>Classes</th><th></th></tr></thead>
                <tbody>
                  {filteredSubjects.map((subject) => (
                    <tr key={subject.id}>
                      <td><strong>{subject.name}</strong></td><td><span className="academic-code">{subject.code}</span></td><td>{subject.learningArea}</td><td>{subject.levels.join(", ")}</td><td><span className={statusClass(subject.type)}>{subject.type}</span></td><td>{subject.classIds.length}</td>
                      <td>{editable && <div className="academic-row-actions"><button className="academic-icon-button" aria-label={`Edit ${subject.name}`} onClick={() => setModal({ type: "subject", id: subject.id })} type="button"><Edit3 size={15} /></button><button className="academic-icon-button academic-icon-button--danger" aria-label={`Archive ${subject.name}`} onClick={() => { if (window.confirm(`Archive ${subject.name}?`)) academic.archiveSubject(school.id, subject.id); }} type="button"><Archive size={15} /></button></div>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredSubjects.length === 0 && <div className="academic-empty"><Layers3 size={28} /><strong>No subjects found</strong><p>Configure subjects for this school.</p></div>}
            </div>
          </article>
        </section>
      )}

      {tab === "curriculum" && (
        <section className="academic-tab-panel">
          <article className="academic-card">
            <div className="academic-card-heading"><div><span>CURRICULUM STRUCTURE</span><h2>Learning areas and subjects</h2></div>{editable && <button className="academic-text-button" onClick={() => setModal({ type: "curriculum" })} type="button"><Plus size={15} /> Add configuration</button>}</div>
            <div className="academic-curriculum-grid">
              {(["KG", "Primary", "JHS"] as EducationalLevel[]).map((level) => (
                <div className="academic-curriculum-column" key={level}>
                  <div className="academic-curriculum-heading"><span>{level}</span><strong>{schoolCurriculum.filter((record) => record.level === level).length} configurations</strong></div>
                  {schoolCurriculum.filter((record) => record.level === level).map((record) => {
                    const subject = schoolSubjects.find((item) => item.id === record.subjectId);
                    return (
                      <div className="academic-curriculum-item" key={record.id}>
                        <span>{record.category}</span><strong>{subject?.name ?? "Unassigned subject"}</strong>
                        <div><span className={statusClass(record.status)}>{record.status}</span>{editable && <button className="academic-icon-button" aria-label={`Edit ${subject?.name ?? "curriculum"}`} onClick={() => setModal({ type: "curriculum", id: record.id })} type="button"><Edit3 size={15} /></button>}</div>
                      </div>
                    );
                  })}
                  {schoolCurriculum.filter((record) => record.level === level).length === 0 && <p className="academic-inline-empty">No curriculum configuration yet.</p>}
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {tab === "assignments" && (
        <section className="academic-tab-panel">
          <div className="academic-toolbar">
            <label className="academic-search"><Search aria-hidden="true" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teacher or class" /></label>
          </div>
          <article className="academic-card">
            <div className="academic-card-heading"><div><span>TEACHER WORKLOAD</span><h2>{schoolAssignments.length} active assignments</h2></div>{editable && <button className="academic-text-button" onClick={() => setModal({ type: "assignment" })} type="button"><Plus size={15} /> New assignment</button>}</div>
            <div className="academic-table-wrap">
              <table className="academic-table">
                <thead><tr><th>Teacher</th><th>Class</th><th>Subjects</th><th>Term</th><th>Role</th><th></th></tr></thead>
                <tbody>
                  {schoolAssignments.filter((assignment) => {
                    const classRecord = schoolClasses.find((item) => item.id === assignment.classId);
                    const teacherName = employeeName(employees, assignment.teacherId);
                    return `${teacherName} ${classRecord?.name ?? ""}`.toLowerCase().includes(search.toLowerCase())
                  }).map((assignment) => {
                    const classRecord = schoolClasses.find((item) => item.id === assignment.classId);
                    const termRecord = schoolTerms.find((item) => item.id === assignment.termId);
                    return (
                      <tr key={assignment.id}>
                        <td><strong>{employeeName(employees, assignment.teacherId)}</strong></td><td>{classRecord?.name ?? "Unassigned"}</td><td>{assignment.subjectIds.map((id) => schoolSubjects.find((subject) => subject.id === id)?.name).filter(Boolean).join(", ")}</td><td>{termRecord?.name ?? "Term"}</td><td>{assignment.isClassTeacher ? <span className="academic-status academic-status--active">Class teacher</span> : "Subject teacher"}</td>
                        <td>{editable && <div className="academic-row-actions"><button className="academic-icon-button" aria-label="Edit assignment" onClick={() => setModal({ type: "assignment", id: assignment.id })} type="button"><Edit3 size={15} /></button><button className="academic-icon-button academic-icon-button--danger" aria-label="Remove assignment" onClick={() => { if (window.confirm("Remove this teacher assignment?")) academic.removeAssignment(school.id, assignment.id); }} type="button"><Trash2 size={15} /></button></div>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {schoolAssignments.length === 0 && <div className="academic-empty"><UserRoundCheck size={28} /><strong>No assignments found</strong><p>Assign existing teachers to classes and subjects.</p></div>}
            </div>
          </article>
        </section>
      )}

      {tab === "calendar" && (
        <section className="academic-tab-panel">
          <div className="academic-calendar-toolbar">
            <div className="academic-calendar-nav">
              <button className="academic-icon-button" aria-label="Previous month" onClick={() => {
                const date = new Date(`${month}-01T12:00:00`);
                date.setMonth(date.getMonth() - 1);
                setMonth(date.toISOString().slice(0, 7));
              }} type="button"><ChevronLeft size={16} /></button>
              <strong>{new Intl.DateTimeFormat("en-GH", { month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(`${month}-01T12:00:00`))}</strong>
              <button className="academic-icon-button" aria-label="Next month" onClick={() => {
                const date = new Date(`${month}-01T12:00:00`);
                date.setMonth(date.getMonth() + 1);
                setMonth(date.toISOString().slice(0, 7));
              }} type="button"><ChevronRight size={16} /></button>
            </div>
            <label className="academic-search"><Search aria-hidden="true" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events" /></label>
            <label className="academic-filter"><Filter aria-hidden="true" size={15} /><select value={calendarCategory} onChange={(event) => setCalendarCategory(event.target.value)}><option value="all">All categories</option>{["School", "Academic", "Examination", "Holiday", "Vacation", "Reopening"].map((category) => <option key={category}>{category}</option>)}</select></label>
            <div className="academic-view-switcher" aria-label="Calendar view">
              {(["month", "week", "list"] as const).map((mode) => <button className={calendarMode === mode ? "is-active" : ""} key={mode} onClick={() => setCalendarMode(mode)} type="button">{mode}</button>)}
            </div>
          </div>

          {calendarMode === "month" && (() => {
            const first = new Date(`${month}-01T12:00:00`);
            const start = new Date(first);
            start.setDate(first.getDate() - first.getDay());
            const cells = Array.from({ length: 42 }, (_, index) => {
              const date = new Date(start);
              date.setDate(start.getDate() + index);
              return date;
            });
            return (
              <article className="academic-calendar-card">
                <div className="academic-calendar-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="academic-calendar-grid">
                  {cells.map((date) => {
                    const iso = date.toLocaleDateString("en-CA", { timeZone: "Africa/Accra" });
                    const dayEvents = filteredEvents.filter((event) => iso >= event.startDate && iso <= event.endDate);
                    return (
                      <div className={iso.slice(0, 7) === month ? "academic-calendar-day" : "academic-calendar-day is-outside"} key={iso}>
                        <span>{date.getDate()}</span>
                        {dayEvents.slice(0, 2).map((event) => <button className={`academic-calendar-event category-${event.category.toLowerCase()}`} key={event.id} onClick={() => editable && eventModal(event)} type="button">{event.title}</button>)}
                        {dayEvents.length > 2 && <small>+{dayEvents.length - 2} more</small>}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })()}

          {calendarMode === "week" && (() => {
            const base = new Date(`${month}-01T12:00:00`);
            const start = new Date(base);
            start.setDate(base.getDate() - base.getDay());
            return (
              <article className="academic-calendar-card academic-week-card">
                {Array.from({ length: 7 }, (_, index) => {
                  const date = new Date(start);
                  date.setDate(start.getDate() + index);
                  const iso = date.toLocaleDateString("en-CA", { timeZone: "Africa/Accra" });
                  const dayEvents = filteredEvents.filter((event) => iso >= event.startDate && iso <= event.endDate);
                  return (
                    <div className="academic-week-day" key={iso}>
                      <header><strong>{new Intl.DateTimeFormat("en-GH", { weekday: "short" }).format(date)}</strong><span>{date.getDate()}</span></header>
                      {dayEvents.map((event) => <button key={event.id} onClick={() => editable && eventModal(event)} type="button"><strong>{event.title}</strong><span>{event.category}</span></button>)}
                      {dayEvents.length === 0 && <p>No events</p>}
                    </div>
                  );
                })}
              </article>
            );
          })()}

          {calendarMode === "list" && (
            <article className="academic-card">
              <div className="academic-card-heading"><div><span>SCHEDULE</span><h2>Events and key dates</h2></div></div>
              <div className="academic-event-list">
                {filteredEvents.slice().sort((a, b) => a.startDate.localeCompare(b.startDate)).map((event) => (
                  <div className="academic-event-list-row" key={event.id}>
                    <span className="academic-event-date"><strong>{new Date(`${event.startDate}T12:00:00`).getDate()}</strong><small>{new Intl.DateTimeFormat("en-GH", { month: "short" }).format(new Date(`${event.startDate}T12:00:00`))}</small></span>
                    <div><strong>{event.title}</strong><p>{event.description || "No additional description."}</p></div>
                    <span className={statusClass(event.category)}>{event.category}</span>
                    {editable && <div className="academic-row-actions"><button className="academic-icon-button" aria-label={`Edit ${event.title}`} onClick={() => eventModal(event)} type="button"><Edit3 size={15} /></button><button className="academic-icon-button academic-icon-button--danger" aria-label={`Delete ${event.title}`} onClick={() => { if (window.confirm(`Delete ${event.title}?`)) academic.removeCalendarEvent(school.id, event.id); }} type="button"><Trash2 size={15} /></button></div>}
                  </div>
                ))}
                {filteredEvents.length === 0 && <div className="academic-empty"><CalendarDays size={28} /><strong>No calendar events</strong><p>Add an event or adjust the category filter.</p></div>}
              </div>
            </article>
          )}
        </section>
      )}

      {tab === "reports" && (
        <section className="academic-tab-panel">
          <div className="academic-report-actions">
            <article className="academic-report-summary"><span>Enrolled students</span><strong>{schoolStudents.length}</strong><small>Active records in {school.name}</small></article>
            <article className="academic-report-summary"><span>Average occupancy</span><strong>{schoolClasses.length ? Math.round(schoolClasses.reduce((sum, record) => sum + ((occupancyByClass[record.name] ?? 0) / record.capacity) * 100, 0) / schoolClasses.length) : 0}%</strong><small>Across active classes</small></article>
            <article className="academic-report-summary"><span>Subjects offered</span><strong>{schoolSubjects.length}</strong><small>{schoolSubjects.filter((subject) => subject.type === "Optional").length} optional</small></article>
            <button className="academic-primary-button" onClick={exportAcademicReport} type="button"><Download size={16} /> Export CSV</button>
          </div>
          <div className="academic-two-column academic-reports-grid">
            <article className="academic-card">
              <div className="academic-card-heading"><div><span>ENROLMENT BY CLASS</span><h2>Class occupancy</h2></div></div>
              <div className="academic-report-bars">
                {schoolClasses.map((record) => {
                  const count = occupancyByClass[record.name] ?? 0;
                  const percent = Math.round((count / record.capacity) * 100);
                  return <div key={record.id}><div><strong>{record.name}</strong><span>{count} / {record.capacity}</span></div><span className="academic-report-bar"><i style={{ width: `${Math.min(percent, 100)}%` }} /></span></div>;
                })}
              </div>
            </article>
            <article className="academic-card">
              <div className="academic-card-heading"><div><span>ENROLMENT BY LEVEL</span><h2>Educational levels</h2></div></div>
              <div className="academic-level-report">
                {(["KG", "Primary", "JHS"] as EducationalLevel[]).map((level) => {
                  const count = schoolStudents.filter((student) => student.level === level).length;
                  return <div key={level}><span className={`academic-level-dot academic-level-dot--${level.toLowerCase()}`} /><strong>{level}</strong><span>{count} students</span></div>;
                })}
              </div>
            </article>
          </div>
          <article className="academic-card">
            <div className="academic-card-heading"><div><span>ACADEMIC YEAR OVERVIEW</span><h2>{activeYear?.name ?? "Academic year"} summary</h2></div></div>
            <div className="academic-report-table">
              <div><span>Terms configured</span><strong>{schoolTerms.filter((term) => term.academicYearId === activeYear?.id).length}</strong></div>
              <div><span>Active classes</span><strong>{schoolClasses.filter((record) => record.academicYearId === activeYear?.id).length}</strong></div>
              <div><span>Curriculum configurations</span><strong>{schoolCurriculum.filter((record) => record.academicYearId === activeYear?.id).length}</strong></div>
              <div><span>Teacher assignments</span><strong>{schoolAssignments.filter((assignment) => assignment.academicYearId === activeYear?.id).length}</strong></div>
            </div>
          </article>
        </section>
      )}

      {modal && (
        <StudentModal
          description={
            modal.type === "year" ? "Configure dates and academic year status." :
            modal.type === "term" ? "Configure Ghana's three-term calendar." :
            modal.type === "class" ? "Create or update a class and stream." :
            modal.type === "subject" ? "Configure a school subject catalogue entry." :
            modal.type === "curriculum" ? "Link a subject to a level and learning area." :
            modal.type === "assignment" ? "Assign an existing teacher to a class and subjects." :
            "Schedule a school, academic or vacation event."
          }
          onClose={closeModal}
          size="wide"
          title={
            modal.id ? "Edit record" :
            modal.type === "year" ? "New academic year" :
            modal.type === "term" ? "Configure term" :
            modal.type === "class" ? "New class or stream" :
            modal.type === "subject" ? "New subject" :
            modal.type === "curriculum" ? "Add curriculum configuration" :
            modal.type === "assignment" ? "New teacher assignment" :
            "New calendar event"
          }
        >
          <form className="academic-form" onSubmit={saveModal}>
            {error && <div className="academic-form-error">{error}</div>}

            {modal.type === "year" && (() => {
              const record = schoolYears.find((item) => item.id === modal.id);
              return <>
                <label><span>Academic year</span><input name="name" defaultValue={record?.name ?? ""} placeholder="2027/28" required /></label>
                <div className="academic-form-grid"><label><span>Opening date</span><input name="openingDate" type="date" defaultValue={record?.openingDate ?? ""} required /></label><label><span>Closing date</span><input name="closingDate" type="date" defaultValue={record?.closingDate ?? ""} required /></label></div>
                <label><span>Status</span><select name="status" defaultValue={record?.status ?? "upcoming"}><option value="upcoming">Upcoming</option><option value="active">Active</option><option value="completed">Completed</option></select></label>
              </>;
            })()}

            {modal.type === "term" && (() => {
              const record = schoolTerms.find((item) => item.id === modal.id);
              return <>
                <div className="academic-form-grid"><label><span>Academic year</span><select name="academicYearId" defaultValue={record?.academicYearId ?? activeYear?.id}><option value="">Select year</option>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label><label><span>Term</span><select name="name" defaultValue={record?.name ?? "First Term"}>{["First Term", "Second Term", "Third Term"].map((name) => <option key={name}>{name}</option>)}</select></label></div>
                <div className="academic-form-grid academic-form-grid--four"><label><span>Opening</span><input name="openingDate" type="date" defaultValue={record?.openingDate ?? ""} required /></label><label><span>Closing</span><input name="closingDate" type="date" defaultValue={record?.closingDate ?? ""} required /></label><label><span>Vacation</span><input name="vacationDate" type="date" defaultValue={record?.vacationDate ?? ""} required /></label><label><span>Reopening</span><input name="reopeningDate" type="date" defaultValue={record?.reopeningDate ?? ""} required /></label></div>
                <label><span>Status</span><select name="status" defaultValue={record?.status ?? "upcoming"}><option value="upcoming">Upcoming</option><option value="active">Active</option><option value="completed">Completed</option></select></label>
              </>;
            })()}

            {modal.type === "class" && (() => {
              const record = schoolClasses.find((item) => item.id === modal.id);
              return <>
                <div className="academic-form-grid"><label><span>Academic year</span><select name="academicYearId" defaultValue={record?.academicYearId ?? activeYear?.id}>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label><label><span>Grade</span><select name="grade" defaultValue={record?.grade ?? "Primary 1"}>{GHANA_GRADES.flatMap((group) => group.grades.map((grade) => <option key={grade}>{grade}</option>))}</select></label></div>
                <div className="academic-form-grid"><label><span>Class name</span><input name="name" defaultValue={record?.name ?? ""} placeholder="Primary 1 A" required /></label><label><span>Stream</span><input name="stream" defaultValue={record?.stream ?? "A"} placeholder="A" /></label></div>
                <div className="academic-form-grid"><label><span>Educational level</span><select name="level" defaultValue={record?.level ?? "Primary"}><option value="KG">KG</option><option value="Primary">Primary</option><option value="JHS">JHS</option></select></label><label><span>Capacity</span><input name="capacity" type="number" min="1" defaultValue={record?.capacity ?? 40} required /></label></div>
                <label><span>Class teacher</span><select name="classTeacherId" defaultValue={record?.classTeacherId ?? ""}><option value="">Unassigned</option>{employees.filter((person) => person.schoolId === school.id && person.kind === "teacher").map((person) => <option value={person.id} key={person.id}>{employeeName(employees, person.id)}</option>)}</select></label>
              </>;
            })()}

            {modal.type === "subject" && (() => {
              const record = schoolSubjects.find((item) => item.id === modal.id);
              return <>
                <div className="academic-form-grid"><label><span>Subject name</span><input name="name" defaultValue={record?.name ?? ""} required /></label><label><span>Subject code</span><input name="code" defaultValue={record?.code ?? ""} required /></label></div>
                <div className="academic-form-grid"><label><span>Learning area</span><input name="learningArea" defaultValue={record?.learningArea ?? ""} required /></label><label><span>Requirement</span><select name="type" defaultValue={record?.type ?? "Compulsory"}><option>Compulsory</option><option>Optional</option></select></label></div>
                <fieldset className="academic-checkbox-group"><legend>Educational levels</legend>{(["KG", "Primary", "JHS"] as EducationalLevel[]).map((level) => <label key={level}><input name="levels" type="checkbox" value={level} defaultChecked={record?.levels.includes(level) ?? false} /><span>{level}</span></label>)}</fieldset>
                <fieldset className="academic-checkbox-group"><legend>Classes</legend>{schoolClasses.map((recordClass) => <label key={recordClass.id}><input name="classIds" type="checkbox" value={recordClass.id} defaultChecked={record?.classIds.includes(recordClass.id) ?? false} /><span>{recordClass.name}</span></label>)}</fieldset>
                <label><span>Status</span><select name="status" defaultValue={record?.status ?? "active"}><option value="active">Active</option><option value="archived">Archived</option></select></label>
              </>;
            })()}

            {modal.type === "curriculum" && (() => {
              const record = schoolCurriculum.find((item) => item.id === modal.id);
              return <>
                <div className="academic-form-grid"><label><span>Academic year</span><select name="academicYearId" defaultValue={record?.academicYearId ?? activeYear?.id}>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label><label><span>Educational level</span><select name="level" defaultValue={record?.level ?? "Primary"}><option value="KG">KG</option><option value="Primary">Primary</option><option value="JHS">JHS</option></select></label></div>
                <div className="academic-form-grid"><label><span>Subject</span><select name="subjectId" defaultValue={record?.subjectId ?? ""}><option value="">Select subject</option>{schoolSubjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.name}</option>)}</select></label><label><span>Curriculum category</span><input name="category" defaultValue={record?.category ?? ""} placeholder="Languages" required /></label></div>
                <label><span>Status</span><select name="status" defaultValue={record?.status ?? "draft"}><option value="draft">Draft</option><option value="approved">Approved</option></select></label>
              </>;
            })()}

            {modal.type === "assignment" && (() => {
              const record = schoolAssignments.find((item) => item.id === modal.id);
              return <>
                <div className="academic-form-grid"><label><span>Academic year</span><select name="academicYearId" defaultValue={record?.academicYearId ?? activeYear?.id}>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label><label><span>Term</span><select name="termId" defaultValue={record?.termId ?? activeTerm?.id}>{schoolTerms.filter((term) => term.academicYearId === (record?.academicYearId ?? activeYear?.id)).map((term) => <option value={term.id} key={term.id}>{term.name}</option>)}</select></label></div>
                <div className="academic-form-grid"><label><span>Teacher</span><select name="teacherId" defaultValue={record?.teacherId ?? ""}><option value="">Select teacher</option>{employees.filter((person) => person.schoolId === school.id && person.kind === "teacher").map((person) => <option value={person.id} key={person.id}>{employeeName(employees, person.id)}</option>)}</select></label><label><span>Class</span><select name="classId" defaultValue={record?.classId ?? ""}><option value="">Select class</option>{schoolClasses.map((recordClass) => <option value={recordClass.id} key={recordClass.id}>{recordClass.name}</option>)}</select></label></div>
                <fieldset className="academic-checkbox-group"><legend>Subjects</legend>{schoolSubjects.map((subject) => <label key={subject.id}><input name="subjectIds" type="checkbox" value={subject.id} defaultChecked={record?.subjectIds.includes(subject.id) ?? false} /><span>{subject.name}</span></label>)}</fieldset>
                <label className="academic-check"><input name="isClassTeacher" type="checkbox" defaultChecked={record?.isClassTeacher ?? false} /><span>Set as class teacher</span></label>
              </>;
            })()}

            {modal.type === "event" && (() => {
              const record = schoolEvents.find((item) => item.id === modal.id);
              return <>
                <label><span>Event title</span><input name="title" defaultValue={record?.title ?? ""} required /></label>
                <label><span>Description</span><textarea name="description" defaultValue={record?.description ?? ""} rows={3} /></label>
                <div className="academic-form-grid"><label><span>Start date</span><input name="startDate" type="date" defaultValue={record?.startDate ?? ""} required /></label><label><span>End date</span><input name="endDate" type="date" defaultValue={record?.endDate ?? ""} required /></label></div>
                <div className="academic-form-grid"><label><span>Academic year</span><select name="academicYearId" defaultValue={record?.academicYearId ?? activeYear?.id}>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label><label><span>Category</span><select name="category" defaultValue={record?.category ?? "School"}>{["School", "Academic", "Examination", "Holiday", "Vacation", "Reopening"].map((category) => <option key={category}>{category}</option>)}</select></label></div>
              </>;
            })()}

            <div className="academic-form-actions"><button className="academic-secondary-button" onClick={closeModal} type="button"><X size={15} /> Cancel</button><button className="academic-primary-button" type="submit">Save record</button></div>
          </form>
        </StudentModal>
      )}
    </div>
  );
}
