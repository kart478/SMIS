import type { ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CircleAlert,
  Clock3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WorkspaceViewId } from "./workspace-model";

export type Period = "term" | "year";

export interface Metric {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  trend?: string;
  direction?: "up" | "down" | "neutral";
}

export interface ActivityItem {
  initials: string;
  name: string;
  action: string;
  time: string;
  tone?: "blue" | "sand" | "green" | "violet";
}

export interface ListItem {
  title: string;
  detail: string;
  time?: string;
  badge?: string;
  tone?: "blue" | "sand" | "green" | "violet";
}

interface MetricGridProps {
  metrics: Metric[];
}

export function MetricGrid({ metrics }: MetricGridProps) {
  return (
    <div className="dashboard-metric-grid">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const TrendIcon =
          metric.direction === "down" ? ArrowDownRight : ArrowUpRight;

        return (
          <article className="dashboard-metric-card" key={metric.label}>
            <div className="metric-card-top">
              <span className="metric-icon">
                <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
              </span>
              {metric.trend && (
                <span
                  className={`metric-trend metric-trend--${metric.direction ?? "up"}`}
                >
                  <TrendIcon aria-hidden="true" size={13} />
                  {metric.trend}
                </span>
              )}
            </div>
            <p>{metric.label}</p>
            <strong className="metric-value">{metric.value}</strong>
            <small>{metric.detail}</small>
          </article>
        );
      })}
    </div>
  );
}

interface PanelProps {
  title: string;
  eyebrow?: string;
  note?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function DashboardPanel({
  title,
  eyebrow,
  note,
  action,
  className = "",
  children,
}: PanelProps) {
  return (
    <section className={`dashboard-panel ${className}`}>
      <div className="dashboard-panel-heading">
        <div>
          {eyebrow && <span className="panel-eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
          {note && <p>{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

interface TrendChartProps {
  id: string;
  title: string;
  unit?: string;
  period: Period;
  termValues: number[];
  yearValues: number[];
  labels: string[];
  formatter?: (value: number) => string;
  color?: string;
}

export function TrendChart({
  id,
  title,
  unit,
  period,
  termValues,
  yearValues,
  labels,
  formatter = (value) => `${value}`,
  color = "#2878a8",
}: TrendChartProps) {
  const values = period === "term" ? termValues : yearValues;
  const maxValue = Math.max(...values, 1);
  const left = 38;
  const right = 550;
  const top = 24;
  const bottom = 158;
  const points = values.map((value, index) => {
    const x = left + (right - left) * (index / Math.max(values.length - 1, 1));
    const y = bottom - (value / maxValue) * (bottom - top);
    return { x, y, value };
  });
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const area = `${left},${bottom} ${line} ${right},${bottom}`;
  const gradientId = `trend-fill-${id}`;
  const currentLabel = period === "term" ? "This term" : "Year to date";
  const previousLabel = period === "term" ? "Previous term" : "Previous year";

  return (
    <DashboardPanel
      className="trend-panel"
      note={unit}
      title={title}
      action={
        <div
          aria-label={`${currentLabel} compared with ${previousLabel}`}
          className="chart-legend"
        >
          <span>
            <i aria-hidden="true" /> {currentLabel}
          </span>
          <span>
            <i aria-hidden="true" className="legend-muted" /> {previousLabel}
          </span>
        </div>
      }
    >
      <div className="trend-chart">
        <svg
          aria-label={`${title}: ${values.map(formatter).join(", ")}`}
          role="img"
          viewBox="0 0 590 210"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity=".2" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((lineIndex) => {
            const y = top + ((bottom - top) / 3) * lineIndex;
            return (
              <line
                key={lineIndex}
                stroke="#e9f0f3"
                strokeDasharray={lineIndex === 3 ? undefined : "3 6"}
                x1={left}
                x2={right}
                y1={y}
                y2={y}
              />
            );
          })}
          <polygon fill={`url(#${gradientId})`} points={area} />
          <polyline
            fill="none"
            points={line}
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          {points.map(({ x, y }, index) => (
            <g key={`${id}-${index}`}>
              <circle
                cx={x}
                cy={y}
                fill="#fff"
                r="5"
                stroke={color}
                strokeWidth="2.5"
              />
              <text
                fill="#7f95a2"
                fontSize="10"
                textAnchor="middle"
                x={x}
                y="187"
              >
                {labels[index]}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className="chart-summary">
        <span>
          Latest {currentLabel.toLocaleLowerCase()} reading
          <strong>{formatter(values[values.length - 1] ?? 0)}</strong>
        </span>
        <span className="chart-period-label">
          {period === "term" ? "Term 1 · 2026/27" : "Academic year 2026/27"}
        </span>
      </div>
    </DashboardPanel>
  );
}

interface BarListProps {
  title: string;
  items: { label: string; value: number; display: string; tone?: string }[];
}

export function BarList({ title, items }: BarListProps) {
  return (
    <DashboardPanel title={title} className="bar-list-panel">
      <div className="bar-list">
        {items.map((item) => (
          <div className="bar-list-item" key={item.label}>
            <div className="bar-list-label">
              <span>{item.label}</span>
              <strong>{item.display}</strong>
            </div>
            <div
              aria-label={`${item.label}: ${item.display}`}
              className="bar-track"
              role="img"
            >
              <span
                className={`bar-fill${item.tone ? ` bar-fill--${item.tone}` : ""}`}
                style={{ width: `${Math.min(Math.max(item.value, 0), 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </DashboardPanel>
  );
}

interface ActivityFeedProps {
  title: string;
  items: ActivityItem[];
  note?: string;
}

export function ActivityFeed({ title, items, note }: ActivityFeedProps) {
  return (
    <DashboardPanel title={title} note={note} className="activity-panel">
      <div className="activity-list">
        {items.map((activity, index) => (
          <div className="activity-item" key={`${activity.name}-${index}`}>
            <span
              className={`activity-avatar activity-avatar--${activity.tone ?? "blue"}`}
            >
              {activity.initials}
            </span>
            <p>
              <strong>{activity.name}</strong> {activity.action}
              <small>
                <Clock3 aria-hidden="true" size={12} /> {activity.time}
              </small>
            </p>
          </div>
        ))}
      </div>
    </DashboardPanel>
  );
}

interface DetailListProps {
  title: string;
  items: ListItem[];
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DetailList({
  title,
  items,
  className = "",
  emptyTitle = "Nothing to follow up yet",
  emptyDescription = "New updates for your role will appear here.",
}: DetailListProps) {
  return (
    <DashboardPanel title={title} className={`detail-list-panel ${className}`}>
      {items.length ? (
        <div className="detail-list">
          {items.map((item) => (
            <div
              className="detail-list-item"
              key={`${item.title}-${item.detail}`}
            >
              <span
                className={`detail-list-mark detail-list-mark--${item.tone ?? "blue"}`}
              >
                <CircleAlert aria-hidden="true" size={15} />
              </span>
              <span className="detail-list-copy">
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </span>
              {item.badge && (
                <span className="detail-list-badge">{item.badge}</span>
              )}
              {item.time && (
                <time className="detail-list-time">{item.time}</time>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="dashboard-empty-state">
          <span className="empty-state-icon">
            <Clock3 aria-hidden="true" size={18} />
          </span>
          <strong>{emptyTitle}</strong>
          <p>{emptyDescription}</p>
        </div>
      )}
    </DashboardPanel>
  );
}

interface QuickActionsProps {
  actions: {
    label: string;
    detail: string;
    icon: LucideIcon;
    view: WorkspaceViewId;
  }[];
  onAction: (view: WorkspaceViewId) => void;
}

export function QuickActions({ actions, onAction }: QuickActionsProps) {
  return (
    <div aria-label="Quick actions" className="quick-action-grid">
      {actions.map(({ label, detail, icon: Icon, view }) => (
        <button
          className="quick-action"
          key={label}
          onClick={() => onAction(view)}
          type="button"
        >
          <span className="quick-action-icon">
            <Icon aria-hidden="true" size={17} />
          </span>
          <span>
            <strong>{label}</strong>
            <small>{detail}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

export function GhanaCedi({ amount }: { amount: number }) {
  return (
    <>
      {new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 0,
      }).format(amount)}
    </>
  );
}

export function DashboardSectionTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="dashboard-section-title">
      <div>
        <p className="dashboard-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="dashboard-section-description">{description}</p>
      </div>
      {action}
    </div>
  );
}
