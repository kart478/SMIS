"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  LogOut,
  Search,
  Settings,
  X,
} from "lucide-react";
import {
  getRoleOption,
  getVisibleNavigation,
  roleOptions,
  workspaceViews,
  type DemoSchool,
  type RoleId,
  type WorkspaceViewId,
} from "./workspace-model";

interface WorkspaceTopbarProps {
  role: RoleId;
  userName: string;
  userTitle: string;
  initials: string;
  school?: DemoSchool;
  schoolOptions: DemoSchool[];
  activeView: WorkspaceViewId;
  period: "term" | "year";
  onPeriodChange: (period: "term" | "year") => void;
  onRoleChange: (role: RoleId) => void;
  onSchoolChange: (schoolId: string) => void;
  onNavigate: (view: WorkspaceViewId) => void;
  onLogout: () => void;
  onOpenMobileNavigation: () => void;
}

const notices: {
  role: RoleId | "all";
  title: string;
  detail: string;
  view: WorkspaceViewId;
}[] = [
  {
    role: "school_administrator",
    title: "Admissions review",
    detail: "Three new learner enquiries are ready to review.",
    view: "admissions",
  },
  {
    role: "headteacher",
    title: "Term reports",
    detail: "Four class reports are waiting for your review.",
    view: "results",
  },
  {
    role: "teacher",
    title: "Assessment reminder",
    detail: "Primary 5 mathematics scores are due this week.",
    view: "exams",
  },
  {
    role: "accountant",
    title: "Payment verification",
    detail: "Six manually recorded payments need verification.",
    view: "payments",
  },
  {
    role: "parent",
    title: "Homework shared",
    detail: "A new class assignment has been shared with your family.",
    view: "assignments",
  },
  {
    role: "student",
    title: "Upcoming assignment",
    detail: "Your English language assignment is due on Friday.",
    view: "assignments",
  },
  {
    role: "school_owner",
    title: "School overview",
    detail: "Your term collection summary is ready to review.",
    view: "fees",
  },
  {
    role: "all",
    title: "A new term is taking shape",
    detail: "Review your school calendar and upcoming activities.",
    view: "dashboard",
  },
];

export function WorkspaceTopbar({
  role,
  userName,
  userTitle,
  initials,
  school,
  schoolOptions,
  activeView,
  period,
  onPeriodChange,
  onRoleChange,
  onSchoolChange,
  onNavigate,
  onLogout,
  onOpenMobileNavigation,
}: WorkspaceTopbarProps) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [readNotices, setReadNotices] = useState(false);
  const roleOption = getRoleOption(role);
  const visibleNavigation = getVisibleNavigation(role);
  const searchResults = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    return visibleNavigation.filter((item) =>
      item.label.toLocaleLowerCase().includes(term),
    );
  }, [query, visibleNavigation]);
  const roleNotices = notices.filter(
    (notice) => notice.role === "all" || notice.role === role,
  );
  const page = workspaceViews[activeView];
  const today = new Intl.DateTimeFormat("en-GH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Africa/Accra",
  }).format(new Date());
  const demoMode = process.env.NODE_ENV !== "production";

  function selectView(view: WorkspaceViewId) {
    onNavigate(view);
    setQuery("");
    setSearchOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }

  return (
    <header className="workspace-topbar">
      <div className="workspace-topbar-main">
        <button
          aria-label="Open workspace navigation"
          className="workspace-mobile-menu-button"
          onClick={onOpenMobileNavigation}
          type="button"
        >
          <span aria-hidden="true" className="mobile-menu-glyph">
            <span />
            <span />
            <span />
          </span>
        </button>
        <div className="workspace-page-heading">
          <div aria-label="Breadcrumb" className="workspace-breadcrumb">
            <span>{roleOption.workspace}</span>
            <span aria-hidden="true">/</span>
            <strong>{page.title}</strong>
          </div>
          <h1>{page.title}</h1>
        </div>

        <div className="workspace-topbar-tools">
          {demoMode && (
            <label className="demo-role-switcher">
              <span>DEMO ROLE</span>
              <select
                aria-label="Switch demonstration role"
                onChange={(event) => {
                  const option = roleOptions.find(
                    (item) => item.id === event.target.value,
                  );
                  if (option) onRoleChange(option.id);
                }}
                value={role}
              >
                {roleOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {role === "school_owner" && schoolOptions.length > 1 && (
            <label className="school-context-switcher">
              <span>ACTIVE SCHOOL</span>
              <select
                aria-label="Switch active school"
                onChange={(event) => onSchoolChange(event.target.value)}
                value={school?.id ?? ""}
              >
                {schoolOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="period-switcher">
            <span>ACADEMIC PERIOD</span>
            <select
              aria-label="Filter dashboard academic period"
              onChange={(event) =>
                onPeriodChange(event.target.value === "year" ? "year" : "term")
              }
              value={period}
            >
              <option value="term">Term 1 · 2026/27</option>
              <option value="year">Full year · 2026/27</option>
            </select>
          </label>

          <div className={`workspace-search${searchOpen ? " is-open" : ""}`}>
            <Search aria-hidden="true" size={17} />
            <input
              aria-label="Search workspace sections"
              onBlur={() => setSearchOpen(false)}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                  setSearchOpen(false);
                  event.currentTarget.blur();
                }
                if (event.key === "Enter" && searchResults[0]) {
                  selectView(searchResults[0].id);
                }
              }}
              placeholder="Search"
              value={query}
            />
            {query && (
              <button
                aria-label="Clear search"
                className="workspace-search-clear"
                onClick={() => setQuery("")}
                type="button"
              >
                <X aria-hidden="true" size={14} />
              </button>
            )}
            {searchOpen && query && (
              <div className="workspace-popover workspace-search-results">
                <span className="popover-kicker">SECTIONS</span>
                {searchResults.length ? (
                  searchResults.map((result) => {
                    const Icon = result.icon;
                    return (
                      <button
                        className="search-result"
                        key={result.id}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectView(result.id)}
                        type="button"
                      >
                        <Icon aria-hidden="true" size={16} />
                        <span>{result.label}</span>
                      </button>
                    );
                  })
                ) : (
                  <p className="search-no-results">
                    No matching sections in this role.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="topbar-menu-anchor">
            <button
              aria-expanded={notificationsOpen}
              aria-label={`Notifications, ${readNotices ? 0 : roleNotices.length} unread`}
              className={`workspace-icon-button${
                notificationsOpen ? " is-active" : ""
              }`}
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setProfileOpen(false);
                setHelpOpen(false);
              }}
              type="button"
            >
              <Bell aria-hidden="true" size={18} />
              {!readNotices && (
                <span aria-hidden="true" className="notification-dot" />
              )}
            </button>
            {notificationsOpen && (
              <div className="workspace-popover notifications-popover">
                <div className="popover-heading">
                  <span>
                    <strong>Notifications</strong>
                    <small>
                      {readNotices ? "All caught up" : "For your role"}
                    </small>
                  </span>
                  <button
                    disabled={readNotices}
                    onClick={() => setReadNotices(true)}
                    type="button"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="notification-list">
                  {roleNotices.map((notice) => (
                    <button
                      className={`notification-item${
                        readNotices ? " is-read" : ""
                      }`}
                      key={notice.title}
                      onClick={() => selectView(notice.view)}
                      type="button"
                    >
                      <span className="notification-mark">
                        <Bell aria-hidden="true" size={14} />
                      </span>
                      <span>
                        <strong>{notice.title}</strong>
                        <small>{notice.detail}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="topbar-menu-anchor topbar-help-anchor">
            <button
              aria-expanded={helpOpen}
              aria-label="Help and support"
              className="workspace-icon-button"
              onClick={() => {
                setHelpOpen((open) => !open);
                setProfileOpen(false);
                setNotificationsOpen(false);
              }}
              type="button"
            >
              <CircleHelp aria-hidden="true" size={18} />
            </button>
            {helpOpen && (
              <div className="workspace-popover help-popover">
                <div className="popover-heading">
                  <span>
                    <strong>Need a hand?</strong>
                    <small>Demo workspace guide</small>
                  </span>
                  <button
                    aria-label="Close help panel"
                    className="popover-close"
                    onClick={() => setHelpOpen(false)}
                    type="button"
                  >
                    <X aria-hidden="true" size={16} />
                  </button>
                </div>
                <p>
                  Switch the demo role to explore a different school
                  perspective. Dashboard figures are illustrative only.
                </p>
              </div>
            )}
          </div>

          <div className="topbar-menu-anchor">
            <button
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className={`workspace-profile-button${
                profileOpen ? " is-active" : ""
              }`}
              onClick={() => {
                setProfileOpen((open) => !open);
                setNotificationsOpen(false);
                setHelpOpen(false);
              }}
              type="button"
            >
              <span aria-hidden="true" className="topbar-avatar">
                {initials}
              </span>
              <span className="topbar-profile-copy">
                <strong>{userName}</strong>
                <small>{userTitle}</small>
              </span>
              <ChevronDown aria-hidden="true" size={15} />
            </button>
            {profileOpen && (
              <div className="workspace-popover profile-popover">
                <div className="profile-popover-person">
                  <span aria-hidden="true" className="topbar-avatar">
                    {initials}
                  </span>
                  <span>
                    <strong>{userName}</strong>
                    <small>{userTitle}</small>
                  </span>
                </div>
                {visibleNavigation.some((item) => item.id === "settings") && (
                  <button
                    className="profile-popover-action"
                    onClick={() => selectView("settings")}
                    type="button"
                  >
                    <Settings aria-hidden="true" size={16} />
                    Workspace settings
                  </button>
                )}
                <button
                  className="profile-popover-action profile-logout"
                  onClick={onLogout}
                  type="button"
                >
                  <LogOut aria-hidden="true" size={16} />
                  Return to login preview
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="workspace-topbar-mobile-date">
        <div className="mobile-date-copy">
          <span>{today}</span>
          <span aria-hidden="true">·</span>
          <span>{school?.name ?? "Platform-wide view"}</span>
        </div>
        <div className="workspace-topbar-mobile-controls">
          {demoMode && (
            <label className="mobile-role-switcher">
              <span>DEMO ROLE</span>
              <select
                aria-label="Switch demonstration role"
                onChange={(event) => {
                  const option = roleOptions.find(
                    (item) => item.id === event.target.value,
                  );
                  if (option) onRoleChange(option.id);
                }}
                value={role}
              >
                {roleOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {role === "school_owner" && schoolOptions.length > 1 && (
            <label className="mobile-school-switcher">
              <span>ACTIVE SCHOOL</span>
              <select
                aria-label="Switch active school"
                onChange={(event) => onSchoolChange(event.target.value)}
                value={school?.id ?? ""}
              >
                {schoolOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="mobile-period-switcher">
            <span>ACADEMIC PERIOD</span>
            <select
              aria-label="Filter dashboard academic period"
              onChange={(event) =>
                onPeriodChange(event.target.value === "year" ? "year" : "term")
              }
              value={period}
            >
              <option value="term">Term 1 · 2026/27</option>
              <option value="year">Full year · 2026/27</option>
            </select>
          </label>
        </div>
      </div>
    </header>
  );
}
