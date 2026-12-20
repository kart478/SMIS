"use client";

import {
  ArrowRight,
  BookOpenCheck,
  ClipboardList,
  FileBarChart,
  FileUp,
  GraduationCap,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";
import {
  ActivityFeed,
  BarList,
  DashboardPanel,
  TrendChart,
  type ActivityItem,
} from "./dashboard-widgets";
import {
  BASIC_SCHOOL_CLASSES,
  getStudentFullName,
  type StudentManagementSection,
} from "./student-management-model";
import { useStudentManagement } from "./student-management-store";
import {
  StudentButton,
  StudentMetric,
  StudentPageHeading,
} from "./student-management-ui";

export function StudentManagementOverview({
  schoolId,
  canManage,
  period,
  onOpen,
}: {
  schoolId: string;
  canManage: boolean;
  period: "term" | "year";
  onOpen: (section: StudentManagementSection) => void;
}) {
  const { students, applications, auditEvents } = useStudentManagement();
  const schoolStudents = students.filter(
    (student) => student.schoolId === schoolId,
  );
  const schoolApplications = applications.filter(
    (application) => application.schoolId === schoolId,
  );
  const enrolled = schoolStudents.filter(
    (student) => student.status === "active",
  );
  const recent = [...enrolled]
    .sort((a, b) => b.admissionDate.localeCompare(a.admissionDate))
    .slice(0, 4);
  const awaitingPlacement = schoolStudents.filter(
    (student) => student.status === "pending_placement",
  );
  const pendingApplications = schoolApplications.filter((application) =>
    ["submitted", "under_review"].includes(application.status),
  );
  const levelCounts = ["KG", "Primary", "JHS"].map((level) => {
    const count = enrolled.filter((student) => student.level === level).length;
    return {
      label: level === "KG" ? "Kindergarten" : level,
      value: enrolled.length ? (count / enrolled.length) * 100 : 0,
      display: `${count} students`,
      tone: level === "JHS" ? "green" : level === "KG" ? "sand" : undefined,
    };
  });
  const classCounts = BASIC_SCHOOL_CLASSES.map((schoolClass) => ({
    label: schoolClass.name,
    count: enrolled.filter((student) => student.classId === schoolClass.id)
      .length,
  }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const adminActivities: ActivityItem[] = auditEvents
    .filter((event) => event.schoolId === schoolId)
    .slice(0, 4)
    .map((event) => ({
      initials: event.actor
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2),
      name: event.actor,
      action: event.action.toLocaleLowerCase(),
      time: event.createdAt,
      tone: "blue",
    }));

  const quickActions: {
    label: string;
    detail: string;
    icon: typeof UserPlus;
    section: StudentManagementSection;
  }[] = [
    {
      label: "Register new student",
      detail: "Create an enrolled record",
      icon: UserPlus,
      section: "registration",
    },
    {
      label: "View admissions",
      detail: "Review applications",
      icon: ClipboardList,
      section: "admissions",
    },
    {
      label: "Import students",
      detail: "CSV or Excel workbook",
      icon: FileUp,
      section: "imports",
    },
    {
      label: "Manage classes",
      detail: "Place learners by stream",
      icon: BookOpenCheck,
      section: "placement",
    },
    {
      label: "Generate report",
      detail: "Population and enrolment",
      icon: FileBarChart,
      section: "reports",
    },
  ];

  return (
    <div className="student-management-page">
      <StudentPageHeading
        description="A clear picture of enrolment, admissions, and student records for your school."
        title="Student management"
        action={
          canManage ? (
            <StudentButton
              icon="right"
              onClick={() => onOpen("registration")}
              type="button"
            >
              Register student
            </StudentButton>
          ) : undefined
        }
      />

      <div className="student-metric-grid">
        <StudentMetric
          detail="Currently enrolled"
          icon={GraduationCap}
          label="Enrolled students"
          value={enrolled.length}
        />
        <StudentMetric
          detail={`${period === "term" ? "This term" : "This academic year"} · 2026/27`}
          icon={UserPlus}
          label="New admissions"
          tone="green"
          value={
            enrolled.filter((student) => student.admissionYear === "2026/27")
              .length
          }
        />
        <StudentMetric
          detail="Submitted or in review"
          icon={ClipboardList}
          label="Pending applications"
          tone="sand"
          value={pendingApplications.length}
        />
        <StudentMetric
          detail="Need a class assignment"
          icon={ShieldAlert}
          label="Awaiting placement"
          tone="violet"
          value={awaitingPlacement.length}
        />
        <StudentMetric
          detail="Retained for reporting"
          icon={Users}
          label="Transferred"
          value={
            schoolStudents.filter((student) => student.status === "transferred")
              .length
          }
        />
        <StudentMetric
          detail="Historical records kept"
          icon={Users}
          label="Withdrawn"
          value={
            schoolStudents.filter((student) => student.status === "withdrawn")
              .length
          }
        />
      </div>

      <section aria-label="Student management quick actions">
        <div className="student-subsection-heading">
          <div>
            <h3>Quick actions</h3>
            <p>Common next steps for your student office.</p>
          </div>
        </div>
        <div className="student-quick-actions">
          {quickActions
            .filter(
              (action) =>
                canManage ||
                ["admissions", "placement", "reports"].includes(action.section),
            )
            .map(({ label, detail, icon: Icon, section }) => (
              <button
                className="student-quick-action"
                key={label}
                onClick={() => onOpen(section)}
                type="button"
              >
                <span>
                  <Icon aria-hidden="true" size={17} />
                </span>
                <strong>{label}</strong>
                <small>{detail}</small>
                <ArrowRight aria-hidden="true" size={14} />
              </button>
            ))}
        </div>
      </section>

      <div className="student-dashboard-grid">
        <TrendChart
          formatter={(value) => `${value} learners`}
          id="student-enrolment"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[
            enrolled.length - 4,
            enrolled.length - 3,
            enrolled.length - 2,
            enrolled.length - 1,
            enrolled.length,
            enrolled.length,
          ]}
          title="Student population"
          unit="Enrolled learners"
          yearValues={[
            enrolled.length - 7,
            enrolled.length - 5,
            enrolled.length - 4,
            enrolled.length - 2,
            enrolled.length - 1,
            enrolled.length,
          ]}
        />
        <BarList items={levelCounts} title="Students by education level" />
      </div>

      <div className="student-dashboard-grid">
        <DashboardPanel
          title="Recent admissions"
          note="Latest enrolled student records"
          action={
            <button
              className="student-panel-link"
              onClick={() => onOpen("directory")}
              type="button"
            >
              View directory <ArrowRight aria-hidden="true" size={14} />
            </button>
          }
        >
          <div className="student-recent-list">
            {recent.length ? (
              recent.map((student) => (
                <div className="student-recent-row" key={student.id}>
                  <span className="student-recent-initials">
                    {student.firstName[0]}
                    {student.surname[0]}
                  </span>
                  <span>
                    <strong>{getStudentFullName(student)}</strong>
                    <small>
                      {student.admissionNumber} · {student.className}
                    </small>
                  </span>
                  <time>{student.admissionDate}</time>
                </div>
              ))
            ) : (
              <p className="student-inline-empty">
                New student admissions will appear here.
              </p>
            )}
          </div>
        </DashboardPanel>
        <BarList
          items={classCounts.map(({ label, count }) => ({
            label,
            value: enrolled.length ? (count / enrolled.length) * 100 : 0,
            display: `${count} learners`,
          }))}
          title="Students by class"
        />
      </div>

      <div className="student-dashboard-grid">
        <DashboardPanel title="Students awaiting attention">
          <div className="student-attention-list">
            {pendingApplications.slice(0, 3).map((application) => (
              <button
                className="student-attention-row"
                key={application.id}
                onClick={() => onOpen("admissions")}
                type="button"
              >
                <span className="student-attention-dot student-attention-dot--amber" />
                <span>
                  <strong>
                    {application.applicant.firstName}{" "}
                    {application.applicant.surname}
                  </strong>
                  <small>Admission application · {application.reference}</small>
                </span>
                <ArrowRight aria-hidden="true" size={14} />
              </button>
            ))}
            {awaitingPlacement.slice(0, 2).map((student) => (
              <button
                className="student-attention-row"
                key={student.id}
                onClick={() => onOpen("placement")}
                type="button"
              >
                <span className="student-attention-dot student-attention-dot--blue" />
                <span>
                  <strong>{getStudentFullName(student)}</strong>
                  <small>Student needs a class placement</small>
                </span>
                <ArrowRight aria-hidden="true" size={14} />
              </button>
            ))}
            {!pendingApplications.length && !awaitingPlacement.length && (
              <p className="student-inline-empty">
                No student records need follow-up.
              </p>
            )}
          </div>
        </DashboardPanel>
        {adminActivities.length ? (
          <ActivityFeed
            items={adminActivities}
            note="Updates made during this session"
            title="Recent record activity"
          />
        ) : (
          <DashboardPanel title="Recent record activity">
            <p className="student-inline-empty">
              Student record updates will be listed here for this session.
            </p>
          </DashboardPanel>
        )}
      </div>
    </div>
  );
}
