"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import {
  getNavigationForRole,
  getRoleOption,
  type DemoSchool,
  type RoleId,
  type WorkspaceViewId,
} from "./workspace-model";

interface WorkspaceSidebarProps {
  role: RoleId;
  school?: DemoSchool;
  collapsed: boolean;
  mobileOpen: boolean;
  activeView: WorkspaceViewId;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
  onNavigate: (view: WorkspaceViewId) => void;
  onLogout: () => void;
}

export function WorkspaceSidebar({
  role,
  school,
  collapsed,
  mobileOpen,
  activeView,
  onToggleCollapsed,
  onCloseMobile,
  onNavigate,
  onLogout,
}: WorkspaceSidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const roleOption = getRoleOption(role);
  const groups = getNavigationForRole(role);
  const isPlatform = roleOption.scope === "platform";

  function toggleGroup(label: string) {
    setExpandedGroups((current) => ({
      ...current,
      [label]: !(current[label] ?? true),
    }));
  }

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="workspace-sidebar-scrim"
          onClick={onCloseMobile}
          type="button"
        />
      )}
      <aside
        aria-label={`${roleOption.workspace} navigation`}
        className={`workspace-sidebar${collapsed ? " is-collapsed" : ""}${
          mobileOpen ? " is-mobile-open" : ""
        }`}
      >
        <div className="workspace-sidebar-top">
          <div className="workspace-brand">
            <span aria-hidden="true" className="workspace-brand-mark">
              <span>{isPlatform ? "S" : (school?.initials ?? "S")}</span>
            </span>
            {!collapsed && (
              <span className="workspace-brand-copy">
                <strong>SMIS</strong>
                <small>
                  {isPlatform ? "Platform console" : "School workspace"}
                </small>
              </span>
            )}
          </div>
          <button
            aria-label="Close mobile navigation"
            className="workspace-mobile-close"
            onClick={onCloseMobile}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </div>

        {!collapsed && (
          <div className="workspace-context-card">
            <span className="workspace-context-label">
              {isPlatform ? "PLATFORM WORKSPACE" : "ACTIVE SCHOOL"}
            </span>
            <strong>{isPlatform ? "All schools" : school?.name}</strong>
            <small>
              {isPlatform ? "Ghana · Platform operations" : school?.region}
            </small>
          </div>
        )}

        <nav aria-label="Workspace sections" className="workspace-navigation">
          {groups.map((group) => {
            const expanded = expandedGroups[group.label] ?? true;

            return (
              <section className="workspace-nav-group" key={group.label}>
                <button
                  aria-expanded={expanded}
                  className="workspace-nav-group-toggle"
                  onClick={() => toggleGroup(group.label)}
                  title={collapsed ? group.label : undefined}
                  type="button"
                >
                  <span>{group.label}</span>
                  {collapsed ? null : expanded ? (
                    <ChevronDown aria-hidden="true" size={14} />
                  ) : (
                    <ChevronRight aria-hidden="true" size={14} />
                  )}
                </button>
                {expanded && (
                  <div className="workspace-nav-items">
                    {group.items.map(({ id, label, icon: Icon }) => (
                      <button
                        aria-current={activeView === id ? "page" : undefined}
                        className={`workspace-nav-item${
                          activeView === id ? " is-active" : ""
                        }`}
                        key={id}
                        onClick={() => {
                          onNavigate(id);
                          onCloseMobile();
                        }}
                        title={collapsed ? label : undefined}
                        type="button"
                      >
                        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                        {!collapsed && <span>{label}</span>}
                        {activeView === id && (
                          <span
                            aria-hidden="true"
                            className="nav-active-mark"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </nav>

        <div className="workspace-sidebar-bottom">
          <div className="workspace-demo-flag">
            <span aria-hidden="true" className="demo-flag-dot" />
            {!collapsed && <span>Demonstration workspace</span>}
          </div>
          <div className="workspace-role-card">
            <span aria-hidden="true" className="workspace-role-avatar">
              {roleOption.shortLabel.slice(0, 1)}
            </span>
            {!collapsed && (
              <span className="workspace-role-copy">
                <strong>{roleOption.shortLabel}</strong>
                <small>Preview permissions</small>
              </span>
            )}
            <button
              aria-label="Log out of demo workspace"
              className="workspace-logout"
              onClick={onLogout}
              title="Return to login preview"
              type="button"
            >
              <LogOut aria-hidden="true" size={16} />
            </button>
          </div>
          <button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="workspace-collapse-toggle"
            onClick={onToggleCollapsed}
            type="button"
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden="true" size={17} />
            ) : (
              <PanelLeftClose aria-hidden="true" size={17} />
            )}
            {!collapsed && <span>Collapse menu</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
