"use client";

import { useEffect, useRef, useState } from "react";
import {
  Archive,
  BarChart3,
  BookOpenCheck,
  ClipboardList,
  FileUp,
  GraduationCap,
  LayoutDashboard,
  Settings,
  UserRoundPlus,
  Users,
} from "lucide-react";
import type { DemoSchool, RoleId, WorkspaceViewId } from "./workspace-model";
import type { StudentManagementSection } from "./student-management-model";
import { StudentAdmissions } from "./student-admissions";
import { StudentDirectoryPage } from "./student-directory";
import { StudentManagementOperations } from "./student-management-operations";
import { StudentManagementOverview } from "./student-management-overview";
import { FeedbackMessage } from "./student-management-ui";

type StudentWorkspaceRole =
  "school_owner" | "school_administrator" | "headteacher" | "teacher";

function isStudentWorkspaceRole(role: RoleId): role is StudentWorkspaceRole {
  return (
    role === "school_owner" ||
    role === "school_administrator" ||
    role === "headteacher" ||
    role === "teacher"
  );
}

const sectionLabels: {
  id: StudentManagementSection;
  label: string;
  icon: typeof Users;
  adminOnly?: boolean;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "admissions", label: "Admissions", icon: ClipboardList },
  { id: "directory", label: "Directory", icon: Users },
  {
    id: "registration",
    label: "Register",
    icon: UserRoundPlus,
    adminOnly: true,
  },
  { id: "placement", label: "Class placement", icon: BookOpenCheck },
  { id: "progression", label: "Progression", icon: GraduationCap },
  { id: "lifecycle", label: "Lifecycle", icon: Archive, adminOnly: true },
  { id: "imports", label: "Import / export", icon: FileUp, adminOnly: true },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings, adminOnly: true },
];

function sectionForView(
  view: WorkspaceViewId,
  role: RoleId,
): StudentManagementSection {
  if (view === "admissions") return "admissions";
  if (view === "classes") return "placement";
  return role === "teacher" ? "directory" : "overview";
}

function routeForSection(section: StudentManagementSection): WorkspaceViewId {
  if (section === "admissions") return "admissions";
  if (section === "placement") return "classes";
  return "students";
}

export function StudentManagementModule({
  role,
  school,
  activeView,
  period,
  onNavigate,
}: {
  role: RoleId;
  school?: DemoSchool;
  activeView: WorkspaceViewId;
  period: "term" | "year";
  onNavigate: (view: WorkspaceViewId) => void;
}) {
  const canAccess = isStudentWorkspaceRole(role);
  const [section, setSection] = useState(() =>
    sectionForView(activeView, role),
  );
  const pendingSection = useRef<StudentManagementSection | undefined>(
    undefined,
  );

  useEffect(() => {
    const pending = pendingSection.current;
    if (pending) {
      setSection(pending);
      pendingSection.current = undefined;
      return;
    }
    setSection(sectionForView(activeView, role));
  }, [activeView, role]);

  function openSection(nextSection: StudentManagementSection) {
    setSection(nextSection);
    const route = routeForSection(nextSection);
    if (activeView !== route) {
      pendingSection.current = nextSection;
      onNavigate(route);
    }
  }

  if (!canAccess) {
    return (
      <div className="student-management-page">
        <FeedbackMessage tone="error">
          This role does not have access to school student records. Platform
          administrators require explicit school authorisation; parents and
          students must use their linked portal views.
        </FeedbackMessage>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="student-management-page">
        <FeedbackMessage tone="error">
          Choose an authorised school workspace before opening student records.
        </FeedbackMessage>
      </div>
    );
  }

  const visibleSections =
    role === "teacher"
      ? sectionLabels.filter((item) => item.id === "directory")
      : role === "headteacher"
        ? sectionLabels.filter(
            (item) =>
              !item.adminOnly &&
              !["registration", "lifecycle", "imports", "settings"].includes(
                item.id,
              ),
          )
        : sectionLabels;

  return (
    <div className="student-management-module">
      <div
        aria-label="Student management sections"
        className="student-module-nav"
      >
        {visibleSections.map(({ id, label, icon: Icon }) => (
          <button
            aria-current={section === id ? "page" : undefined}
            className={section === id ? "is-active" : ""}
            key={id}
            onClick={() => openSection(id)}
            type="button"
          >
            <Icon aria-hidden="true" size={15} />
            {label}
          </button>
        ))}
      </div>

      {section === "overview" && (
        <StudentManagementOverview
          canManage={role !== "teacher"}
          onOpen={openSection}
          period={period}
          schoolId={school.id}
        />
      )}
      {section === "admissions" && (
        <StudentAdmissions
          canManage={role === "school_owner" || role === "school_administrator"}
          canReview={
            role === "school_owner" ||
            role === "school_administrator" ||
            role === "headteacher"
          }
          onOpen={openSection}
          schoolId={school.id}
        />
      )}
      {(section === "directory" || section === "registration") && (
        <StudentDirectoryPage
          key={section}
          role={role}
          schoolId={school.id}
          startInRegistration={section === "registration"}
        />
      )}
      {[
        "placement",
        "progression",
        "lifecycle",
        "imports",
        "reports",
        "settings",
      ].includes(section) &&
        role !== "teacher" && (
          <StudentManagementOperations
            role={role}
            schoolId={school.id}
            section={
              section as
                | "placement"
                | "progression"
                | "lifecycle"
                | "imports"
                | "reports"
                | "settings"
            }
          />
        )}
    </div>
  );
}
