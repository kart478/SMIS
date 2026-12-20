"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Download, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { RoleId } from "./workspace-model";
import type {
  AdmissionStatus,
  StudentStatus,
} from "./student-management-model";

export function canManageStudents(role: RoleId) {
  return role === "school_owner" || role === "school_administrator";
}

export function canReviewAdmissions(role: RoleId) {
  return canManageStudents(role) || role === "headteacher";
}

export function canViewStudentDirectory(role: RoleId) {
  return (
    canManageStudents(role) || role === "headteacher" || role === "teacher"
  );
}

export function StudentPageHeading({
  eyebrow = "STUDENT MANAGEMENT",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="student-page-heading">
      <div>
        <p className="student-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action && <div className="student-heading-actions">{action}</div>}
    </div>
  );
}

export function StudentButton({
  children,
  variant = "primary",
  icon,
  className = "",
  ...props
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "quiet" | "danger";
  icon?: "left" | "right";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`student-button student-button--${variant} ${className}`.trim()}
      {...props}
    >
      {icon === "left" && <ArrowLeft aria-hidden="true" size={16} />}
      {children}
      {icon === "right" && <ArrowRight aria-hidden="true" size={16} />}
    </button>
  );
}

export function StudentModal({
  title,
  description,
  onClose,
  children,
  size = "standard",
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "standard" | "wide";
}) {
  return (
    <div
      className="student-modal-backdrop"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        aria-label={title}
        aria-modal="true"
        className={`student-modal student-modal--${size}`}
        role="dialog"
      >
        <header className="student-modal-header">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button
            aria-label="Close dialog"
            className="student-icon-button"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        <div className="student-modal-body">{children}</div>
      </section>
    </div>
  );
}

const admissionStatusLabels: Record<AdmissionStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  waitlisted: "Waitlisted",
  enrolled: "Enrolled",
  cancelled: "Cancelled",
};

const studentStatusLabels: Record<StudentStatus, string> = {
  active: "Active",
  pending_placement: "Awaiting placement",
  transferred: "Transferred",
  withdrawn: "Withdrawn",
  archived: "Archived",
  completed: "Completed",
};

export function AdmissionStatusBadge({ status }: { status: AdmissionStatus }) {
  return (
    <span className={`student-status student-status--${status}`}>
      <span aria-hidden="true" />
      {admissionStatusLabels[status]}
    </span>
  );
}

export function StudentStatusBadge({ status }: { status: StudentStatus }) {
  return (
    <span className={`student-status student-status--${status}`}>
      <span aria-hidden="true" />
      {studentStatusLabels[status]}
    </span>
  );
}

export function StudentAvatar({
  firstName,
  surname,
  size = "regular",
}: {
  firstName: string;
  surname: string;
  size?: "regular" | "large";
}) {
  return (
    <span
      className={`student-avatar student-avatar--${size}`}
      aria-hidden="true"
    >
      {firstName.charAt(0)}
      {surname.charAt(0)}
    </span>
  );
}

export function StudentEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="student-empty-state">
      <span className="student-empty-icon">
        <Check aria-hidden="true" size={18} />
      </span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function StudentField({
  label,
  name,
  error,
  required,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={`student-field${error ? " has-error" : ""}`}>
      <label htmlFor={name}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <small>{hint}</small>}
      {error && (
        <small className="student-field-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

export function StudentMetric({
  label,
  value,
  detail,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: "blue" | "green" | "sand" | "violet";
}) {
  return (
    <article className="student-metric-card">
      <div className="student-metric-top">
        <span className={`student-metric-icon student-metric-icon--${tone}`}>
          <Icon aria-hidden="true" size={17} />
        </span>
      </div>
      <small>{label}</small>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}

export function StudentDataTable({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`student-table-scroll ${className}`}>
      <table className="student-data-table">{children}</table>
    </div>
  );
}

export function downloadTextFile(
  filename: string,
  content: string,
  type: string,
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function FeedbackMessage({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "success" | "error";
}) {
  return (
    <p className={`student-feedback student-feedback--${tone}`} role="status">
      {children}
    </p>
  );
}

export function ExportButton({
  children = "Export CSV",
  onClick,
}: {
  children?: ReactNode;
  onClick: () => void;
}) {
  return (
    <StudentButton
      className="student-export-button"
      onClick={onClick}
      type="button"
      variant="secondary"
    >
      <Download aria-hidden="true" size={15} />
      {children}
    </StudentButton>
  );
}

export function formatStatusLabel(status: AdmissionStatus | StudentStatus) {
  if (status in admissionStatusLabels) {
    return admissionStatusLabels[status as AdmissionStatus];
  }
  return studentStatusLabels[status as StudentStatus];
}
