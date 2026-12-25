"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BarChart3,
  Check,
  ClipboardCheck,
  Download,
  Search,
  Settings2,
  ShieldAlert,
  Users,
} from "lucide-react";
import type { DemoSchool, RoleId } from "./workspace-model";
import { useAcademicManagement } from "./academic-management-store";
import { usePeopleManagement } from "./people-management-store";
import { useStudentManagement } from "./student-management-store";
import { useAttendanceManagement } from "./attendance-management-store";
import type { AttendanceStatus } from "./attendance-management-model";

type AttendanceTab = "dashboard" | "students" | "staff" | "concerns" | "reports" | "settings";

interface AttendanceManagementProps {
  role: RoleId;
  school: DemoSchool;
  actor: string;
}

function canManage(role: RoleId) {
  return role === "school_owner" ||
    role === "school_administrator" ||
    role === "headteacher";
}

function canEditStudent(role: RoleId) {
  return canManage(role) || role === "teacher";
}

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([contents], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AttendanceManagementModule({
  role,
  school,
  actor,
}: AttendanceManagementProps) {
  const academic = useAcademicManagement();
  const { students } = useStudentManagement();
  const { employees } = usePeopleManagement();
  const attendance = useAttendanceManagement();
  const [tab, setTab] = useState<AttendanceTab>("dashboard");
  const [date, setDate] = useState("2026-12-25");
  const [academicYearId, setAcademicYearId] = useState("");
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const schoolYears = academic.academicYears.filter((record) => record.schoolId === school.id);
  const activeYear = schoolYears.find((record) => record.isActive) ?? schoolYears[0];
  const schoolTerms = academic.terms.filter((record) => record.schoolId === school.id);
  const schoolClasses = academic.classes.filter((record) =>
    record.schoolId === school.id &&
    record.status === "active" &&
    (!academicYearId || record.academicYearId === academicYearId),
  );
  const schoolSettings = attendance.settings.find((record) => record.schoolId === school.id);

  useEffect(() => {
    if (!academicYearId && activeYear) setAcademicYearId(activeYear.id);
  }, [academicYearId, activeYear]);

  useEffect(() => {
    if (!termId) {
      const activeTerm = schoolTerms.find((record) =>
        record.academicYearId === (academicYearId || activeYear?.id) &&
        record.status === "active",
      );
      setTermId(activeTerm?.id ?? "");
    }
  }, [academicYearId, activeYear?.id, schoolTerms, termId]);

  useEffect(() => {
    if (!classId && schoolClasses[0]) setClassId(schoolClasses[0].id);
  }, [classId, schoolClasses]);

  const classStudents = useMemo(() => students.filter((student) =>
    student.schoolId === school.id &&
    (!classId || student.classId === classId) &&
    student.status !== "transferred" &&
    student.status !== "withdrawn" &&
    student.status !== "archived",
  ), [classId, school.id, students]);

  const filteredStudents = classStudents.filter((student) =>
    `${student.firstName} ${student.middleName} ${student.surname}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const session = attendance.ensureSession(
    school.id,
    "student",
    academicYearId || activeYear?.id || "",
    termId,
    date,
    classId,
  );

  const currentRecords = attendance.records.filter((record) =>
    record.schoolId === school.id &&
    record.sessionId === session.id &&
    record.personType === "student",
  );

  const counts = {
    present: currentRecords.filter((record) => record.status === "present").length,
    absent: currentRecords.filter((record) => record.status === "absent").length,
    late: currentRecords.filter((record) => record.status === "late").length,
    excused: currentRecords.filter((record) => record.status === "excused").length,
  };
  const attendancePercent = classStudents.length
    ? Math.round(((counts.present + counts.late + counts.excused) / classStudents.length) * 100)
    : 0;

  function recordStatus(studentId: string, status: AttendanceStatus) {
    if (!canEditStudent(role)) return;
    attendance.setRecordStatus(school.id, session.id, studentId, "student", status);
  }

  function markAllPresent() {
    if (!canEditStudent(role)) return;
    if (!window.confirm("Mark every student in this class present?")) return;
    classStudents.forEach((student) => recordStatus(student.id, "present"));
  }

  function applySelectedStatus(status: AttendanceStatus) {
    if (!canEditStudent(role) || selected.size === 0) return;
    if (!window.confirm(`Change ${selected.size} selected student(s) to ${status}?`)) return;
    selected.forEach((studentId) => recordStatus(studentId, status));
  }

  function exportReport() {
    downloadCsv("attendance-report.csv", [
      ["Student", "Admission number", "Status", "Remark", "Date", "Academic year", "Term"],
      ...classStudents.map((student) => {
        const record = currentRecords.find((item) => item.personId === student.id);
        return [
          [student.firstName, student.middleName, student.surname].filter(Boolean).join(" "),
          student.admissionNumber,
          record?.status ?? "not recorded",
          record?.remark ?? "",
          date,
          activeYear?.name ?? "",
          schoolTerms.find((term) => term.id === termId)?.name ?? "",
        ];
      }),
    ]);
  }

  const tabs: { id: AttendanceTab; label: string; icon: typeof ClipboardCheck }[] = [
    { id: "dashboard", label: "Overview", icon: BarChart3 },
    { id: "students", label: "Student attendance", icon: ClipboardCheck },
    { id: "staff", label: "Staff attendance", icon: Users },
    { id: "concerns", label: "Absences & concerns", icon: ShieldAlert },
    { id: "reports", label: "Reports", icon: Download },
    { id: "settings", label: "Settings", icon: Settings2 },
  ];

  return (
    <section className="attendance-management">
      <header className="attendance-header">
        <div>
          <p className="attendance-eyebrow">Attendance management</p>
          <h1>{tab === "staff" ? "Staff attendance" : "Daily attendance"}</h1>
          <p>Record and review authorised attendance for {school.name}.</p>
        </div>
        {tab === "students" && canEditStudent(role) && (
          <button type="button" className="attendance-primary" onClick={() => attendance.completeSession(school.id, session.id, actor)}>
            <Check aria-hidden="true" size={15} /> Complete session
          </button>
        )}
      </header>

      <nav className="attendance-tabs" aria-label="Attendance sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button type="button" className={tab === id ? "is-active" : ""} onClick={() => setTab(id)} key={id}>
            <Icon aria-hidden="true" size={15} /> {label}
          </button>
        ))}
      </nav>

      {tab === "dashboard" && (
        <>
          <div className="attendance-metrics">
            <div className="attendance-metric"><span>Enrolled students</span><strong>{classStudents.length}</strong></div>
            <div className="attendance-metric"><span>Present today</span><strong>{counts.present}</strong></div>
            <div className="attendance-metric"><span>Absent / late</span><strong>{counts.absent} / {counts.late}</strong></div>
            <div className="attendance-metric"><span>Attendance recorded</span><strong>{attendancePercent}%</strong></div>
          </div>
          <div className="attendance-panel-grid">
            <article className="attendance-panel">
              <h3>Attendance status</h3>
              <p className="attendance-empty">
                {currentRecords.length
                  ? `${currentRecords.length} student records have been recorded for this session.`
                  : "No attendance session has been recorded yet."}
              </p>
            </article>
            <article className="attendance-panel">
              <h3>Session completion</h3>
              <p className="attendance-empty">
                {attendance.sessions.find((item) => item.id === session.id)?.status === "completed"
                  ? "This attendance session is completed."
                  : "This attendance session is pending completion."}
              </p>
            </article>
          </div>
        </>
      )}

      {tab === "students" && (
        <>
          <div className="attendance-toolbar">
            <div className="attendance-search"><Search aria-hidden="true" size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" /></div>
            <label>Academic year
              <select value={academicYearId} onChange={(event) => { setAcademicYearId(event.target.value); setTermId(""); }}>
                {schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}
              </select>
            </label>
            <label>Term
              <select value={termId} onChange={(event) => setTermId(event.target.value)}>
                {schoolTerms.filter((term) => term.academicYearId === academicYearId).map((term) => <option value={term.id} key={term.id}>{term.name}</option>)}
              </select>
            </label>
            <label>Class
              <select value={classId} onChange={(event) => setClassId(event.target.value)}>
                {schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name} {record.stream}</option>)}
              </select>
            </label>
            <label>Date
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
          </div>
          {canEditStudent(role) && (
            <div className="attendance-actions-row">
              <div className="attendance-status-actions">
                <button type="button" className="attendance-secondary" onClick={markAllPresent}>Mark all present</button>
                {(["absent", "late", "excused", "present"] as AttendanceStatus[]).map((status) => (
                  <button type="button" key={status} onClick={() => applySelectedStatus(status)} disabled={selected.size === 0}>Set selected {status}</button>
                ))}
              </div>
              <button type="button" className="attendance-secondary" onClick={exportReport}><Download aria-hidden="true" size={14} /> Export CSV</button>
            </div>
          )}
          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead><tr><th><input type="checkbox" aria-label="Select all" onChange={(event) => setSelected(event.target.checked ? new Set(filteredStudents.map((student) => student.id)) : new Set())} /></th><th>Student</th><th>Admission no.</th><th>Recorded status</th><th>{canEditStudent(role) ? "Change status" : "Remark"}</th></tr></thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const record = currentRecords.find((item) => item.personId === student.id);
                  return (
                    <tr key={student.id}>
                      <td><input type="checkbox" checked={selected.has(student.id)} onChange={(event) => setSelected((current) => { const next = new Set(current); event.target.checked ? next.add(student.id) : next.delete(student.id); return next; })} /></td>
                      <td><strong>{[student.firstName, student.middleName, student.surname].filter(Boolean).join(" ")}</strong></td>
                      <td>{student.admissionNumber}</td>
                      <td><span className={`attendance-badge attendance-badge--${record?.status ?? "present"}`}>{record?.status ?? "not recorded"}</span></td>
                      <td>
                        {canEditStudent(role) ? (
                          <div className="attendance-status-actions">
                            {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map((status) => (
                              <button type="button" className={record?.status === status ? "is-active" : ""} onClick={() => recordStatus(student.id, status)} key={status}>{status}</button>
                            ))}
                          </div>
                        ) : <span>{record?.remark || "No remark"}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "staff" && (
        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead><tr><th>Staff member</th><th>Department</th><th>Arrival</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {employees.filter((employee) => employee.schoolId === school.id).map((employee) => (
                <tr key={employee.id}>
                  <td><strong>{[employee.firstName, employee.middleName, employee.surname].filter(Boolean).join(" ")}</strong></td>
                  <td>{employee.jobTitle}</td>
                  <td>—</td>
                  <td><span className="attendance-badge">not recorded</span></td>
                  <td>
                    {canManage(role) && (
                      <div className="attendance-status-actions">
                        {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map((status) => (
                          <button type="button" onClick={() => {
                            const staffSession = attendance.ensureSession(school.id, "staff", academicYearId || activeYear?.id || "", termId, date);
                            attendance.setRecordStatus(school.id, staffSession.id, employee.id, "staff", status);
                          }} key={status}>{status}</button>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "concerns" && (
        <div className="attendance-panel-grid">
          <article className="attendance-panel">
            <h3>Absence explanations awaiting review</h3>
            {attendance.records.filter((record) => record.schoolId === school.id && record.explanationStatus === "pending").length ? (
              attendance.records.filter((record) => record.schoolId === school.id && record.explanationStatus === "pending").map((record) => (
                <div key={record.id} className="attendance-actions-row">
                  <span>{record.absenceExplanation}</span>
                  {canManage(role) && (
                    <>
                      <button type="button" className="attendance-secondary" onClick={() => attendance.reviewExplanation(school.id, record.id, "approved")}>Approve</button>
                      <button type="button" className="attendance-secondary" onClick={() => attendance.reviewExplanation(school.id, record.id, "rejected")}>Reject</button>
                    </>
                  )}
                </div>
              ))
            ) : <p className="attendance-empty">No explanations are awaiting review.</p>}
          </article>
          <article className="attendance-panel">
            <h3>Recorded absence and late concerns</h3>
            {attendance.records.filter((record) => record.schoolId === school.id && (record.status === "absent" || record.status === "late")).length ? (
              attendance.records.filter((record) => record.schoolId === school.id && (record.status === "absent" || record.status === "late")).map((record) => (
                <p key={record.id}>{record.status} · {record.remark || "No remark"}</p>
              ))
            ) : <p className="attendance-empty">No absence or late-arrival concerns recorded.</p>}
          </article>
        </div>
      )}

      {tab === "reports" && (
        <div className="attendance-panel-grid">
          {["Daily report", "Weekly report", "Monthly report", "Term report", "Class report", "Absentee report", "Late arrival report"].map((report) => (
            <article className="attendance-panel" key={report}>
              <h3>{report}</h3>
              <button type="button" className="attendance-secondary" onClick={exportReport}><Download aria-hidden="true" size={14} /> Export CSV</button>
            </article>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <AttendanceSettingsForm
          canManage={canManage(role)}
          schoolId={school.id}
          settings={schoolSettings}
          onSave={attendance.saveSettings}
        />
      )}
    </section>
  );
}

function AttendanceSettingsForm({
  canManage,
  schoolId,
  settings,
  onSave,
}: {
  canManage: boolean;
  schoolId: string;
  settings?: import("./attendance-management-model").AttendanceSettings;
  onSave: (schoolId: string, settings: import("./attendance-management-model").AttendanceSettings) => void;
}) {
  if (!settings) return <p className="attendance-empty">No attendance settings have been configured.</p>;
  return (
    <form
      className="attendance-settings"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        onSave(schoolId, {
          ...settings,
          openingTime: String(form.get("openingTime")),
          expectedArrivalTime: String(form.get("expectedArrivalTime")),
          lateThresholdMinutes: Number(form.get("lateThresholdMinutes")),
          correctionPermissions: String(form.get("correctionPermissions")) as "administrators-only" | "teachers-and-administrators",
          staffAttendanceEnabled: form.get("staffAttendanceEnabled") === "on",
          parentExplanationsEnabled: form.get("parentExplanationsEnabled") === "on",
          teacherRecordingEnabled: form.get("teacherRecordingEnabled") === "on",
        });
      }}
    >
      <label>Opening time<input name="openingTime" type="time" defaultValue={settings.openingTime} disabled={!canManage} /></label>
      <label>Expected arrival<input name="expectedArrivalTime" type="time" defaultValue={settings.expectedArrivalTime} disabled={!canManage} /></label>
      <label>Late threshold (minutes)<input name="lateThresholdMinutes" type="number" min={0} defaultValue={settings.lateThresholdMinutes} disabled={!canManage} /></label>
      <label>Corrections
        <select name="correctionPermissions" defaultValue={settings.correctionPermissions} disabled={!canManage}>
          <option value="administrators-only">Administrators only</option>
          <option value="teachers-and-administrators">Teachers and administrators</option>
        </select>
      </label>
      <label className="attendance-checkbox"><input name="teacherRecordingEnabled" type="checkbox" defaultChecked={settings.teacherRecordingEnabled} disabled={!canManage} /> Teacher recording enabled</label>
      <label className="attendance-checkbox"><input name="staffAttendanceEnabled" type="checkbox" defaultChecked={settings.staffAttendanceEnabled} disabled={!canManage} /> Staff attendance enabled</label>
      <label className="attendance-checkbox"><input name="parentExplanationsEnabled" type="checkbox" defaultChecked={settings.parentExplanationsEnabled} disabled={!canManage} /> Parent explanations enabled</label>
      {canManage && <button type="submit" className="attendance-primary">Save settings</button>}
    </form>
  );
}
