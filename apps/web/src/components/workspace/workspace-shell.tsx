"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  demoSchools,
  demoUsers,
  getRoleOption,
  workspaceViews,
  type RoleId,
  type WorkspaceViewId,
} from "./workspace-model";
import { RoleDashboard, ModulePreview } from "./role-dashboards";
import { WorkspaceSidebar } from "./workspace-sidebar";
import { WorkspaceTopbar } from "./workspace-topbar";
import { StudentManagementModule } from "./student-management-module";
import { StudentManagementProvider } from "./student-management-store";
import { PeopleManagementModule } from "./people-management";
import { PeopleManagementProvider } from "./people-management-store";
import { AcademicManagementModule } from "./academic-management";
import { AcademicManagementProvider } from "./academic-management-store";
import { TeachingOperationsModule } from "./teaching-operations";
import { TeachingOperationsProvider } from "./teaching-operations-store";
import { AttendanceManagementModule } from "./attendance-management";
import { AttendanceManagementProvider } from "./attendance-management-store";
import { TimetableManagementModule } from "./timetable-management";
import { TimetableManagementProvider } from "./timetable-management-store";

export function WorkspaceShell() {
  const router = useRouter();
  const [role, setRole] = useState<RoleId>("school_administrator");
  const [activeSchoolId, setActiveSchoolId] = useState(
    demoSchools[0]?.id ?? "",
  );
  const [activeView, setActiveView] = useState<WorkspaceViewId>("dashboard");
  const [period, setPeriod] = useState<"term" | "year">("term");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const roleOption = getRoleOption(role);
  const demoMode = process.env.NODE_ENV !== "production";

  const user = demoUsers[role];
  const schoolOptions = demoSchools.filter((school) =>
    user.schoolIds.includes(school.id),
  );
  const school =
    schoolOptions.find((option) => option.id === activeSchoolId) ??
    schoolOptions[0] ??
    demoSchools[0]!;
  const activePage = workspaceViews[activeView];

  function changeRole(nextRole: RoleId) {
    if (!demoMode && nextRole !== "school_administrator") return;
    setRole(nextRole);
    setActiveView("dashboard");
    setMobileNavigationOpen(false);
  }

  function navigateTo(view: WorkspaceViewId) {
    setActiveView(view);
  }

  function returnToLogin() {
    router.push("/login");
  }

  return (
    <StudentManagementProvider>
      <PeopleManagementProvider>
        <AcademicManagementProvider>
        <TeachingOperationsProvider>
        <AttendanceManagementProvider>
        <TimetableManagementProvider>
        <div
          className={`workspace-app-shell${
            sidebarCollapsed ? " sidebar-is-collapsed" : ""
          }`}
        >
          <WorkspaceSidebar
            activeView={activeView}
            collapsed={sidebarCollapsed}
            mobileOpen={mobileNavigationOpen}
            onCloseMobile={() => setMobileNavigationOpen(false)}
            onLogout={returnToLogin}
            onNavigate={navigateTo}
            onToggleCollapsed={() =>
              setSidebarCollapsed((collapsed) => !collapsed)
            }
            role={role}
            school={school}
          />
          <div className="workspace-main-column">
            <div className="workspace-demo-banner">
              <span>
                <span aria-hidden="true" className="demo-flag-dot" />
                Demonstration workspace
              </span>
              <p>
                Sample school information only. No account or school records are
                connected.
              </p>
            </div>
            <WorkspaceTopbar
              activeView={activeView}
              initials={user.initials}
              onLogout={returnToLogin}
              onNavigate={navigateTo}
              onOpenMobileNavigation={() => setMobileNavigationOpen(true)}
              onPeriodChange={setPeriod}
              onRoleChange={changeRole}
              onSchoolChange={setActiveSchoolId}
              period={period}
              role={role}
              school={school}
              schoolOptions={schoolOptions}
              userName={user.name}
              userTitle={user.title}
            />
            <main className="workspace-content">
              {activeView === "staff" || activeView === "parents" ? (
                <PeopleManagementModule
                  actor={user.name}
                  activeView={activeView}
                  role={role}
                  school={school}
                />
              ) : activeView === "students" ||
                activeView === "admissions" ? (
                <StudentManagementModule
                  activeView={activeView}
                  onNavigate={navigateTo}
                  period={period}
                  role={role}
                  school={school}
                />
              ) : activeView === "academic-year" ||
                activeView === "classes" ||
                activeView === "subjects" ||
                activeView === "curriculum" ||
                activeView === "calendar" ||
                activeView === "academic-reports" ||
                (activeView === "assignments" &&
                  (role === "school_owner" ||
                    role === "school_administrator" ||
                    role === "headteacher")) ||
                activeView === "my-classes" ? (
                <AcademicManagementModule
                  activeView={activeView}
                  actor={user.name}
                  onNavigate={navigateTo}
                  role={role}
                  school={school}
                />
              ) : activeView === "dashboard" ? (
                <RoleDashboard
                  onNavigate={navigateTo}
                  period={period}
                  role={role}
                  school={school}
                  userName={user.name}
                />
              ) : activeView === "attendance" ? (
                <AttendanceManagementModule
                  actor={user.name}
                  role={role}
                  school={school}
                />
              ) : activeView === "timetable" ? (
                <TimetableManagementModule
                  actor={user.name}
                  role={role}
                  school={school}
                />
              ) : activeView === "exams" ||
                activeView === "results" ||
                activeView === "assignments" ||
                activeView === "my-learning" ? (
                <TeachingOperationsModule
                  activeView={activeView}
                  onNavigate={navigateTo}
                  role={role}
                  school={school}
                />
              ) : (
                <ModulePreview
                  onNavigate={navigateTo}
                  role={role}
                  view={activeView}
                />
              )}
            </main>
            <footer className="workspace-footer">
              <span>SMIS · School, in sync</span>
              <span>
                {roleOption.scope === "platform"
                  ? "Platform-level preview"
                  : `${school?.name ?? "School workspace"} · ${
                      period === "term" ? "Term 1" : "Full academic year"
                    }, 2026/27`}
              </span>
            </footer>
          </div>
        </div>
        </TimetableManagementProvider>
        </AttendanceManagementProvider>
        </TeachingOperationsProvider>
        </AcademicManagementProvider>
      </PeopleManagementProvider>
    </StudentManagementProvider>
  );
}
