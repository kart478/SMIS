"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  Clipboard,
  Download,
  Plus,
  Settings2,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { DemoSchool, RoleId } from "./workspace-model";
import { useAcademicManagement } from "./academic-management-store";
import { usePeopleManagement } from "./people-management-store";
import { useTimetableManagement } from "./timetable-management-store";
import type { WeekDay } from "./timetable-management-model";

type TimetableTab = "weekly" | "daily" | "teacher" | "school" | "settings";

interface TimetableProps {
  role: RoleId;
  school: DemoSchool;
  actor: string;
}

const days: WeekDay[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function canManage(role: RoleId) {
  return role === "school_owner" || role === "school_administrator";
}

function canApprove(role: RoleId) {
  return canManage(role) || role === "headteacher";
}

export function TimetableManagementModule({ role, school, actor }: TimetableProps) {
  const academic = useAcademicManagement();
  const { employees } = usePeopleManagement();
  const timetable = useTimetableManagement();
  const [tab, setTab] = useState<TimetableTab>("weekly");
  const [academicYearId, setAcademicYearId] = useState("");
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [day, setDay] = useState<WeekDay>("Monday");
  const [modal, setModal] = useState<"lesson" | "copy" | undefined>();
  const [error, setError] = useState("");

  const schoolYears = academic.academicYears.filter((record) => record.schoolId === school.id);
  const activeYear = schoolYears.find((record) => record.isActive) ?? schoolYears[0];
  const schoolTerms = academic.terms.filter((record) => record.schoolId === school.id);
  const schoolClasses = academic.classes.filter((record) => record.schoolId === school.id && record.status === "active");
  const schoolSubjects = academic.subjects.filter((record) => record.schoolId === school.id && record.status === "active");
  const schoolTeachers = employees.filter((employee) => employee.schoolId === school.id && employee.kind === "teacher");
  const settings = timetable.settings.find((record) => record.schoolId === school.id);
  const periods = timetable.periods[school.id] ?? [];
  const visibleDays = settings?.operatingDays ?? days;

  useEffect(() => {
    if (!academicYearId && activeYear) setAcademicYearId(activeYear.id);
  }, [academicYearId, activeYear]);
  useEffect(() => {
    if (!termId) {
      setTermId(schoolTerms.find((term) => term.academicYearId === (academicYearId || activeYear?.id) && term.status === "active")?.id ?? "");
    }
  }, [academicYearId, activeYear?.id, schoolTerms, termId]);
  useEffect(() => {
    if (role === "teacher") {
      const teacher = schoolTeachers.find((employee) =>
        [employee.firstName, employee.middleName, employee.surname].filter(Boolean).join(" ") === actor,
      );
      if (teacher) setTeacherId(teacher.id);
    }
  }, [actor, role, schoolTeachers]);
  useEffect(() => {
    if (!classId) {
      if (role === "student" || role === "parent") setClassId("class-primary5-a");
      else setClassId(schoolClasses[0]?.id ?? "");
    }
  }, [classId, role, schoolClasses]);

  const visibleLessons = useMemo(() => timetable.lessons.filter((lesson) => {
    if (lesson.schoolId !== school.id) return false;
    if (academicYearId && lesson.academicYearId !== academicYearId) return false;
    if (termId && lesson.termId !== termId) return false;
    if (tab === "teacher" && teacherId) return lesson.teacherId === teacherId;
    if (role === "teacher" && teacherId) return lesson.teacherId === teacherId;
    if (role === "student" || role === "parent") return lesson.classId === classId;
    if (tab === "weekly" || tab === "daily") return !classId || lesson.classId === classId;
    return true;
  }), [academicYearId, classId, role, tab, teacherId, termId, school.id, timetable.lessons]);

  function saveLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const periodId = String(form.get("periodId"));
    const period = periods.find((item) => item.id === periodId);
    try {
      timetable.saveLesson(school.id, {
        academicYearId: String(form.get("academicYearId")),
        termId: String(form.get("termId")),
        classId: String(form.get("classId")),
        subjectId: String(form.get("subjectId")),
        teacherId: String(form.get("teacherId")),
        classroom: String(form.get("classroom")),
        day: String(form.get("day")) as WeekDay,
        periodId,
        startTime: period?.startTime ?? "",
        endTime: period?.endTime ?? "",
      });
      setModal(undefined);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The lesson could not be saved.");
    }
  }

  function publish() {
    if (!canApprove(role)) return;
    if (!window.confirm("Publish this class timetable? Conflicting lessons will not be published.")) return;
    const conflicts = timetable.publish(school.id, academicYearId, termId, classId);
    setError(conflicts.map((conflict) => conflict.message).join(" "));
  }

  function copyTimetable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const sourceClassId = String(form.get("sourceClassId"));
    const targetClassId = String(form.get("targetClassId"));
    if (sourceClassId === targetClassId) {
      setError("Choose a different destination class.");
      return;
    }
    timetable.copyToClass(school.id, sourceClassId, targetClassId, academicYearId, termId);
    setModal(undefined);
    setError("");
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    const form = new FormData(event.currentTarget);
    timetable.saveSettings(school.id, {
      ...settings,
      openingTime: String(form.get("openingTime")),
      closingTime: String(form.get("closingTime")),
      periodDuration: Number(form.get("periodDuration")),
      periodsPerDay: Number(form.get("periodsPerDay")),
      breakAfterPeriod: Number(form.get("breakAfterPeriod")),
      breakDuration: Number(form.get("breakDuration")),
      operatingDays: visibleDays.filter((item) => form.get(`day-${item}`) === "on"),
    });
    const openingParts = String(form.get("openingTime")).split(":").map(Number);
    const periodDuration = Number(form.get("periodDuration"));
    const periodsPerDay = Number(form.get("periodsPerDay"));
    const breakAfterPeriod = Number(form.get("breakAfterPeriod"));
    const breakDuration = Number(form.get("breakDuration"));
    let minutes = openingParts[0]! * 60 + openingParts[1]!;
    const formatTime = (value: number) =>
      `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
    const nextPeriods = [];
    for (let index = 1; index <= periodsPerDay; index += 1) {
      const start = minutes;
      minutes += periodDuration;
      nextPeriods.push({
        id: `p${index}`,
        name: `Period ${index}`,
        startTime: formatTime(start),
        endTime: formatTime(minutes),
        kind: "lesson" as const,
      });
      if (index === breakAfterPeriod) {
        const breakStart = minutes;
        minutes += breakDuration;
        nextPeriods.push({
          id: "break",
          name: "Break",
          startTime: formatTime(breakStart),
          endTime: formatTime(minutes),
          kind: "break" as const,
        });
      }
    }
    timetable.savePeriods(school.id, nextPeriods);
  }

  const selectedLessons = visibleLessons.filter((lesson) => tab !== "daily" || lesson.day === day);
  const tabs: { id: TimetableTab; label: string }[] = [
    { id: "weekly", label: "Weekly timetable" },
    { id: "daily", label: "Daily timetable" },
    { id: "teacher", label: "Teacher view" },
    { id: "school", label: "Whole school" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <section className="timetable-management">
      <header className="timetable-header">
        <div>
          <p className="timetable-eyebrow">Timetable management</p>
          <h1>Weekly scheduling</h1>
          <p>Create, review and publish conflict-free class schedules.</p>
        </div>
        {canManage(role) && tab !== "settings" && (
          <div className="timetable-header-actions">
            <button type="button" className="timetable-secondary" onClick={() => setModal("copy")}><Clipboard aria-hidden="true" size={15} /> Copy</button>
            <button type="button" className="timetable-primary" onClick={() => setModal("lesson")}><Plus aria-hidden="true" size={15} /> Add lesson</button>
          </div>
        )}
      </header>

      <nav className="timetable-tabs" aria-label="Timetable views">
        {tabs.map((item) => (
          <button type="button" className={tab === item.id ? "is-active" : ""} onClick={() => setTab(item.id)} key={item.id}>
            {item.label}
          </button>
        ))}
      </nav>

      {error && <p className="timetable-error">{error}</p>}

      {tab !== "settings" && (
        <div className="timetable-toolbar">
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
          {(tab === "weekly" || tab === "daily" || tab === "school") && (
            <label>Class
              <select value={classId} onChange={(event) => setClassId(event.target.value)}>
                <option value="">All classes</option>
                {schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}
              </select>
            </label>
          )}
          {(tab === "teacher" || role === "teacher") && (
            <label>Teacher
              <select value={teacherId} onChange={(event) => setTeacherId(event.target.value)} disabled={role === "teacher"}>
                {schoolTeachers.map((teacher) => <option value={teacher.id} key={teacher.id}>{[teacher.firstName, teacher.middleName, teacher.surname].filter(Boolean).join(" ")}</option>)}
              </select>
            </label>
          )}
          {tab === "daily" && (
            <label>Day
              <select value={day} onChange={(event) => setDay(event.target.value as WeekDay)}>
                {visibleDays.map((item) => <option value={item} key={item}>{item}</option>)}
              </select>
            </label>
          )}
        </div>
      )}

      {tab === "settings" ? (
        settings ? (
          <form className="timetable-settings" onSubmit={saveSettings}>
            <label>Opening time<input name="openingTime" type="time" defaultValue={settings.openingTime} disabled={!canManage(role)} /></label>
            <label>Closing time<input name="closingTime" type="time" defaultValue={settings.closingTime} disabled={!canManage(role)} /></label>
            <label>Period duration (minutes)<input name="periodDuration" type="number" min={10} defaultValue={settings.periodDuration} disabled={!canManage(role)} /></label>
            <label>Periods per day<input name="periodsPerDay" type="number" min={1} max={12} defaultValue={settings.periodsPerDay} disabled={!canManage(role)} /></label>
            <label>Break after period<input name="breakAfterPeriod" type="number" min={1} defaultValue={settings.breakAfterPeriod} disabled={!canManage(role)} /></label>
            <label>Break duration (minutes)<input name="breakDuration" type="number" min={5} defaultValue={settings.breakDuration} disabled={!canManage(role)} /></label>
            <fieldset className="timetable-operating-days">
              <legend>Operating days</legend>
              {days.map((item) => (
                <label key={item}>
                  <input name={`day-${item}`} type="checkbox" defaultChecked={settings.operatingDays.includes(item)} disabled={!canManage(role)} />
                  {item}
                </label>
              ))}
            </fieldset>
            {canManage(role) && <button type="submit" className="timetable-primary"><Settings2 aria-hidden="true" size={15} /> Save settings</button>}
          </form>
        ) : <p className="timetable-empty">No timetable settings are configured.</p>
      ) : (
        <>
          <div className="timetable-grid-wrap">
            <div className="timetable-grid">
              <div className="timetable-grid-heading">Time</div>
              {visibleDays.map((item) => <div className="timetable-grid-heading" key={item}>{item}</div>)}
              {periods.filter((period) => period.kind === "lesson").map((period) => (
                <div className="timetable-grid-row" key={period.id}>
                  <div className="timetable-time">
                    <strong>{period.name}</strong>
                    <span>{period.startTime}–{period.endTime}</span>
                  </div>
                  {visibleDays.map((item) => {
                    const lesson = selectedLessons.find((record) =>
                      record.day === item && record.periodId === period.id,
                    );
                    if (!lesson) {
                      return (
                        <button type="button" className="timetable-slot timetable-slot--empty" onClick={() => canManage(role) && setModal("lesson")} key={item}>
                          {canManage(role) ? "Add lesson" : "Free period"}
                        </button>
                      );
                    }
                    const subject = schoolSubjects.find((record) => record.id === lesson.subjectId);
                    const teacher = schoolTeachers.find((record) => record.id === lesson.teacherId);
                    const classRecord = schoolClasses.find((record) => record.id === lesson.classId);
                    return (
                      <article className={`timetable-slot timetable-slot--${lesson.status}`} key={item}>
                        <strong>{subject?.name ?? "Subject"}</strong>
                        <span>{classRecord?.name ?? "Class"}</span>
                        <small>{teacher ? [teacher.firstName, teacher.surname].join(" ") : "Teacher"} · {lesson.classroom}</small>
                        {lesson.status === "published" && <b><Check aria-hidden="true" size={11} /> Published</b>}
                        {canManage(role) && (
                          <button type="button" aria-label="Remove lesson" className="timetable-remove" onClick={() => timetable.removeLesson(school.id, lesson.id)}>
                            <Trash2 aria-hidden="true" size={12} />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          {canApprove(role) && tab !== "teacher" && tab !== "school" && (
            <div className="timetable-actions">
              <span>{selectedLessons.filter((lesson) => lesson.status === "published").length} published lessons · {selectedLessons.filter((lesson) => lesson.status === "draft").length} drafts</span>
              <button type="button" className="timetable-primary" onClick={publish}><Check aria-hidden="true" size={15} /> Publish timetable</button>
            </div>
          )}
        </>
      )}

      {modal === "lesson" && (
        <div className="timetable-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(undefined)}>
          <div className="timetable-modal" role="dialog" aria-modal="true">
            <header><div><p className="timetable-eyebrow">Scheduling</p><h2>Add timetable lesson</h2></div><button type="button" aria-label="Close" onClick={() => setModal(undefined)}><X aria-hidden="true" size={18} /></button></header>
            <form onSubmit={saveLesson}>
              {error && <p className="timetable-error">{error}</p>}
              <div className="timetable-form-grid">
                <label>Academic year<select name="academicYearId" defaultValue={academicYearId}>{schoolYears.map((year) => <option value={year.id} key={year.id}>{year.name}</option>)}</select></label>
                <label>Term<select name="termId" defaultValue={termId}>{schoolTerms.filter((term) => term.academicYearId === academicYearId).map((term) => <option value={term.id} key={term.id}>{term.name}</option>)}</select></label>
                <label>Class<select name="classId" defaultValue={classId}>{schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}</select></label>
                <label>Subject<select name="subjectId">{schoolSubjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.name}</option>)}</select></label>
                <label>Teacher<select name="teacherId">{schoolTeachers.map((teacher) => <option value={teacher.id} key={teacher.id}>{[teacher.firstName, teacher.middleName, teacher.surname].filter(Boolean).join(" ")}</option>)}</select></label>
                <label>Classroom<input name="classroom" defaultValue="P5-A" /></label>
                <label>Day<select name="day">{visibleDays.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
                <label>Period<select name="periodId">{periods.filter((period) => period.kind === "lesson").map((period) => <option value={period.id} key={period.id}>{period.name} · {period.startTime}-{period.endTime}</option>)}</select></label>
              </div>
              <footer><button type="button" className="timetable-secondary" onClick={() => setModal(undefined)}>Cancel</button><button type="submit" className="timetable-primary">Save lesson</button></footer>
            </form>
          </div>
        </div>
      )}

      {modal === "copy" && (
        <div className="timetable-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(undefined)}>
          <div className="timetable-modal timetable-modal--small" role="dialog" aria-modal="true">
            <header><div><p className="timetable-eyebrow">Copy schedule</p><h2>Copy class timetable</h2></div><button type="button" aria-label="Close" onClick={() => setModal(undefined)}><X aria-hidden="true" size={18} /></button></header>
            <form onSubmit={copyTimetable}>
              <div className="timetable-form-grid">
                <label>Source class<select name="sourceClassId">{schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}</select></label>
                <label>Destination class<select name="targetClassId" defaultValue={classId}>{schoolClasses.map((record) => <option value={record.id} key={record.id}>{record.name}</option>)}</select></label>
              </div>
              {error && <p className="timetable-error">{error}</p>}
              <footer><button type="button" className="timetable-secondary" onClick={() => setModal(undefined)}>Cancel</button><button type="submit" className="timetable-primary">Copy timetable</button></footer>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
