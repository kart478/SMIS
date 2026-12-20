"use client";

import {
  ArrowRight,
  Banknote,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  FilePlus2,
  FileText,
  GraduationCap,
  Megaphone,
  Receipt,
  School,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  ActivityFeed,
  BarList,
  DashboardPanel,
  DetailList,
  MetricGrid,
  QuickActions,
  TrendChart,
  type ActivityItem,
  type ListItem,
  type Metric,
  type Period,
} from "./dashboard-widgets";
import {
  demoUsers,
  getRoleOption,
  workspaceViews,
  type DemoSchool,
  type RoleId,
  type WorkspaceViewId,
} from "./workspace-model";
import type { LucideIcon } from "lucide-react";

interface RoleDashboardProps {
  role: RoleId;
  school?: DemoSchool;
  userName: string;
  period: Period;
  onNavigate: (view: WorkspaceViewId) => void;
}

interface DashboardAction {
  label: string;
  detail: string;
  icon: LucideIcon;
  view: WorkspaceViewId;
}

function money(amount: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(amount);
}

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GH", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Africa/Accra",
    }).format(new Date()),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardIntro({
  role,
  school,
  userName,
  message,
  period,
}: {
  role: RoleId;
  school?: DemoSchool;
  userName: string;
  message: string;
  period: Period;
}) {
  const roleLabel = getRoleOption(role).shortLabel;
  const today = new Intl.DateTimeFormat("en-GH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date());

  return (
    <div className="dashboard-welcome-row">
      <div>
        <p className="dashboard-eyebrow">
          {role === "super_admin"
            ? "PLATFORM OVERVIEW"
            : `${roleLabel} overview`}
        </p>
        <h2>
          {greeting()}, {userName.split(" ")[0]}
          <span aria-hidden="true">.</span>
        </h2>
        <p className="dashboard-welcome-description">
          {message}
          {school && <span> · {school.name}</span>}
        </p>
      </div>
      <div className="dashboard-date-card">
        <CalendarDays aria-hidden="true" size={17} />
        <span>
          <strong>{today}</strong>
          <small>
            {school
              ? period === "term"
                ? "Term 1 · 2026/27"
                : "Full year · 2026/27"
              : "SMIS · Ghana"}
          </small>
        </span>
      </div>
    </div>
  );
}

function ActionRow({
  actions,
  onNavigate,
}: {
  actions: DashboardAction[];
  onNavigate: (view: WorkspaceViewId) => void;
}) {
  return <QuickActions actions={actions} onAction={onNavigate} />;
}

const adminActions: DashboardAction[] = [
  {
    label: "Start an admission",
    detail: "Review new learners",
    icon: UserPlus,
    view: "admissions",
  },
  {
    label: "Review student records",
    detail: "Open the student list",
    icon: GraduationCap,
    view: "students",
  },
  {
    label: "Check attendance",
    detail: "See today's class roll",
    icon: ClipboardCheck,
    view: "attendance",
  },
  {
    label: "Plan the term",
    detail: "View school calendar",
    icon: CalendarPlus,
    view: "academic-year",
  },
];

const ownerActions: DashboardAction[] = [
  {
    label: "Review fee collection",
    detail: "Balances and receipts",
    icon: Wallet,
    view: "fees",
  },
  {
    label: "School admissions",
    detail: "See new enquiries",
    icon: UserPlus,
    view: "admissions",
  },
  {
    label: "School reports",
    detail: "Open performance reports",
    icon: FileText,
    view: "reports",
  },
];

const teacherActions: DashboardAction[] = [
  {
    label: "Mark attendance",
    detail: "Open today's class roll",
    icon: ClipboardCheck,
    view: "attendance",
  },
  {
    label: "Create an assignment",
    detail: "Share work with a class",
    icon: FilePlus2,
    view: "assignments",
  },
  {
    label: "Enter assessment scores",
    detail: "Review pending entries",
    icon: ClipboardList,
    view: "exams",
  },
];

const accountantActions: DashboardAction[] = [
  {
    label: "Record a payment",
    detail: "Manual verification only",
    icon: Banknote,
    view: "payments",
  },
  {
    label: "Review unpaid invoices",
    detail: "Follow up balances",
    icon: Receipt,
    view: "invoices",
  },
  {
    label: "Financial report",
    detail: "View collection summary",
    icon: FileText,
    view: "reports",
  },
];

function SuperAdminDashboard({ period, onNavigate }: RoleDashboardProps) {
  const metrics: Metric[] = [
    {
      label: "Registered schools",
      value: "128",
      detail: "Across 11 regions",
      icon: School,
      trend: "+8 this term",
      direction: "up",
    },
    {
      label: "Active schools",
      value: "116",
      detail: "91% platform activity",
      icon: CheckCircle2,
      trend: "+5.2%",
      direction: "up",
    },
    {
      label: "Learners on platform",
      value: "24,680",
      detail: "Across basic education",
      icon: GraduationCap,
      trend: "+12.4%",
      direction: "up",
    },
    {
      label: "Teachers & staff",
      value: "2,140",
      detail: "Across active schools",
      icon: Users,
      trend: "+6.8%",
      direction: "up",
    },
  ];
  const activities: ActivityItem[] = [
    {
      initials: "AK",
      name: "Ankobra Hills School",
      action: "submitted a registration request",
      time: "18 min ago",
      tone: "blue",
    },
    {
      initials: "SM",
      name: "St. Mark's Basic School",
      action: "updated its school profile",
      time: "1 hour ago",
      tone: "green",
    },
    {
      initials: "NK",
      name: "Nkyinkyim Academy",
      action: "added 24 learner records",
      time: "3 hours ago",
      tone: "sand",
    },
  ];
  const registrations: ListItem[] = [
    {
      title: "Ankobra Hills School",
      detail: "Western Region · Basic school",
      badge: "Review",
      tone: "sand",
    },
    {
      title: "New Dawn Preparatory",
      detail: "Ashanti Region · Basic school",
      badge: "Documents ready",
      tone: "green",
    },
    {
      title: "Tano River Academy",
      detail: "Ahafo Region · Basic school",
      badge: "Review",
      tone: "sand",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="A clear view of schools and activity across the SMIS platform."
        period={period}
        role="super_admin"
        userName={demoUsers.super_admin.name}
      />
      <MetricGrid metrics={metrics} />
      <ActionRow
        actions={[
          {
            label: "Review new schools",
            detail: "Registration requests",
            icon: UserPlus,
            view: "registrations",
          },
          {
            label: "Open school directory",
            detail: "Platform-wide school list",
            icon: School,
            view: "schools",
          },
          {
            label: "Platform reports",
            detail: "Activity and reach",
            icon: FileText,
            view: "reports",
          },
        ]}
        onNavigate={onNavigate}
      />
      <div className="dashboard-two-column">
        <TrendChart
          color="#2878a8"
          formatter={(value) => `${value} schools`}
          id="platform-schools"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[92, 98, 102, 109, 113, 116]}
          title="Schools joining the platform"
          unit="Active schools"
          yearValues={[64, 72, 81, 93, 104, 116]}
        />
        <ActivityFeed items={activities} title="Recent platform activity" />
      </div>
      <DetailList
        items={registrations}
        title="New school registrations"
        className="registration-list-panel"
      />
    </div>
  );
}

function OwnerDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Learners",
      value: school.students.toLocaleString("en-GH"),
      detail: "Across KG, Primary & JHS",
      icon: GraduationCap,
      trend: "+4.1%",
      direction: "up",
    },
    {
      label: "Teachers & staff",
      value: school.staff.toString(),
      detail: "Across school operations",
      icon: Users,
      trend: "+2 this term",
      direction: "up",
    },
    {
      label: "Fees collected",
      value: money(school.feesCollected),
      detail: period === "term" ? "This term" : "Year to date",
      icon: Wallet,
      trend: "76% of expected",
      direction: "up",
    },
    {
      label: "Outstanding fees",
      value: money(school.feesOutstanding),
      detail: "Across current invoices",
      icon: Banknote,
      trend: "Follow-up needed",
      direction: "down",
    },
  ];
  const activities: ActivityItem[] = [
    {
      initials: "EB",
      name: "Esi Boateng",
      action: "welcomed 3 new admission enquiries",
      time: "Today · 9:42 am",
      tone: "blue",
    },
    {
      initials: "AF",
      name: "Abena Frimpong",
      action: "submitted Primary 5 attendance",
      time: "Today · 8:26 am",
      tone: "green",
    },
    {
      initials: "YA",
      name: "Yaw Appiah",
      action: "verified a bank transfer payment",
      time: "Yesterday",
      tone: "sand",
    },
  ];
  const events: ListItem[] = [
    {
      title: "End-of-term assessment week",
      detail: "Primary 4–6 · Main hall",
      time: "12 Dec",
      tone: "blue",
    },
    {
      title: "Parents' community meeting",
      detail: "All families · School grounds",
      time: "16 Dec",
      tone: "violet",
    },
    {
      title: "Term 2 planning session",
      detail: "Leadership team",
      time: "05 Jan",
      tone: "sand",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="Your school at a glance, with the details that help you lead."
        period={period}
        role="school_owner"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <ActionRow actions={ownerActions} onNavigate={onNavigate} />
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => money(value)}
          id="owner-fees"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[18000, 26500, 31700, 34900, 41600, school.feesCollected]}
          title="Fee collection"
          unit="GHS · manually recorded collections"
          yearValues={[
            32000,
            56500,
            83400,
            112000,
            139000,
            school.feesCollected,
          ]}
        />
        <ActivityFeed
          items={activities}
          note="Role-appropriate sample activity"
          title="Recent school activity"
        />
      </div>
      <DetailList items={events} title="Coming up at school" />
    </div>
  );
}

function SchoolAdminDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Learners",
      value: school.students.toLocaleString("en-GH"),
      detail: "Currently enrolled",
      icon: GraduationCap,
      trend: "+18 this term",
      direction: "up",
    },
    {
      label: "Admissions",
      value: "34",
      detail: "Enquiries to review",
      icon: UserPlus,
      trend: "8 new this week",
      direction: "up",
    },
    {
      label: "Teachers & staff",
      value: school.staff.toString(),
      detail: "Active school team",
      icon: Users,
      trend: "2 new this term",
      direction: "up",
    },
    {
      label: "Today's attendance",
      value: `${school.attendance}%`,
      detail: "Across submitted class rolls",
      icon: ClipboardCheck,
      trend: "On track",
      direction: "up",
    },
  ];
  const activities: ActivityItem[] = [
    {
      initials: "AF",
      name: "Abena Frimpong",
      action: "submitted Primary 5 class attendance",
      time: "9:04 am",
      tone: "blue",
    },
    {
      initials: "KO",
      name: "Kofi Owusu",
      action: "updated the Term 1 class timetable",
      time: "Yesterday",
      tone: "violet",
    },
    {
      initials: "YA",
      name: "Yaw Appiah",
      action: "verified a school payment",
      time: "Yesterday",
      tone: "green",
    },
  ];
  const adminEvents: ListItem[] = [
    {
      title: "Primary 6 parent meeting",
      detail: "School hall · 2:30 pm",
      time: "Today",
      tone: "blue",
    },
    {
      title: "JHS mock examinations",
      detail: "JHS 1–3 · Assessment week",
      time: "10 Dec",
      tone: "sand",
    },
    {
      title: "Staff planning morning",
      detail: "All teaching staff",
      time: "06 Jan",
      tone: "green",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="The people, learning, and activity that keep your school moving."
        period={period}
        role="school_administrator"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <ActionRow actions={adminActions} onNavigate={onNavigate} />
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => `${value}%`}
          id="admin-attendance"
          labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Today"]}
          period={period}
          termValues={[89, 92, 91, 94, 90, school.attendance]}
          title="Attendance overview"
          unit="Learner attendance"
          yearValues={[88, 90, 91, 92, 91, school.attendance]}
        />
        <ActivityFeed
          items={activities}
          title="Recent administrative activity"
        />
      </div>
      <DetailList items={adminEvents} title="Upcoming school activities" />
    </div>
  );
}

function HeadteacherDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Learner attendance",
      value: `${school.attendance}%`,
      detail: "Whole-school average",
      icon: ClipboardCheck,
      trend: "+1.8%",
      direction: "up",
    },
    {
      label: "Learners",
      value: school.students.toLocaleString("en-GH"),
      detail: "Across 24 class groups",
      icon: GraduationCap,
    },
    {
      label: "Term assessment average",
      value: "78.6%",
      detail: "Across assessed classes",
      icon: BookOpen,
      trend: "+3.2%",
      direction: "up",
    },
    {
      label: "Reports to review",
      value: "4",
      detail: "Class summaries",
      icon: FileText,
      trend: "Needs attention",
      direction: "down",
    },
  ];
  const classResults = [
    { label: "Kindergarten", value: 84, display: "84.0%" },
    { label: "Primary", value: 79, display: "79.3%" },
    { label: "Junior High", value: 74, display: "74.8%" },
  ];
  const upcomingExams: ListItem[] = [
    {
      title: "JHS mock examinations",
      detail: "JHS 1–3 · Core subjects",
      time: "10 Dec",
      tone: "sand",
    },
    {
      title: "Primary end-of-term assessments",
      detail: "Primary 1–6 · Classrooms",
      time: "15 Dec",
      tone: "blue",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="Academic progress and school operations, together in one view."
        period={period}
        role="headteacher"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <div className="dashboard-two-column">
        <BarList items={classResults} title="Assessment performance by level" />
        <DetailList
          emptyTitle="No urgent school notices"
          emptyDescription="New items requiring leadership attention will appear here."
          items={[
            {
              title: "Four class reports need review",
              detail: "Term 1 progress summaries",
              badge: "Review",
              tone: "sand",
            },
            {
              title: "Attendance follow-up",
              detail: "Two class registers are not submitted",
              badge: "Today",
              tone: "blue",
            },
          ]}
          title="Reports needing attention"
        />
      </div>
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => `${value}%`}
          id="headteacher-performance"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[72, 74, 73, 77, 76, 78.6]}
          title="Academic progress"
          unit="Term assessment average"
          yearValues={[68, 70, 72, 74, 76, 78.6]}
        />
        <DetailList items={upcomingExams} title="Upcoming examinations" />
      </div>
      <ActionRow
        actions={[
          {
            label: "Review class reports",
            detail: "Term assessment summaries",
            icon: FileText,
            view: "results",
          },
          {
            label: "View teacher activity",
            detail: "Teaching and class updates",
            icon: Users,
            view: "staff",
          },
          {
            label: "School announcements",
            detail: "Share an update",
            icon: Megaphone,
            view: "communications",
          },
        ]}
        onNavigate={onNavigate}
      />
    </div>
  );
}

function TeacherDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Assigned classes",
      value: "4",
      detail: "KG 2 · Primary 4–6",
      icon: School,
    },
    {
      label: "Learners",
      value: "126",
      detail: "Across your class groups",
      icon: GraduationCap,
      trend: "4 new this term",
      direction: "up",
    },
    {
      label: "Attendance submitted",
      value: "94%",
      detail: "Your class registers",
      icon: ClipboardCheck,
      trend: "+2.1%",
      direction: "up",
    },
    {
      label: "Scores to enter",
      value: "12",
      detail: "Term 1 assessments",
      icon: ClipboardList,
      trend: "Due this week",
      direction: "down",
    },
  ];
  const timetable: ListItem[] = [
    {
      title: "Mathematics · Primary 5 Blue",
      detail: "Classroom 5 · Mrs. A. Frimpong",
      time: "8:00 am",
      tone: "blue",
    },
    {
      title: "English Language · Primary 6",
      detail: "Classroom 6 · Mrs. A. Frimpong",
      time: "10:30 am",
      tone: "sand",
    },
    {
      title: "Creative Arts · Primary 4",
      detail: "Arts room · Mrs. A. Frimpong",
      time: "1:15 pm",
      tone: "violet",
    },
  ];
  const assignments: ListItem[] = [
    {
      title: "Fractions practice",
      detail: "Primary 5 Blue · 18 learners",
      time: "Due Thu",
      tone: "blue",
    },
    {
      title: "Reading reflection",
      detail: "Primary 6 · 24 learners",
      time: "Due Fri",
      tone: "sand",
    },
    {
      title: "Creative patterns",
      detail: "Primary 4 · 21 learners",
      time: "Due Mon",
      tone: "green",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="Your classes, lessons, and next teaching actions."
        period={period}
        role="teacher"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <ActionRow actions={teacherActions} onNavigate={onNavigate} />
      <div className="dashboard-two-column teacher-dashboard-grid">
        <DetailList items={timetable} title="Today's timetable" />
        <DetailList items={assignments} title="Assignments to follow up" />
      </div>
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => `${value}%`}
          id="teacher-progress"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[70, 73, 75, 78, 80, 82]}
          title="Class learning progress"
          unit="Average assessment score"
          yearValues={[66, 70, 72, 76, 79, 82]}
        />
        <div className="teacher-next-lesson">
          <div className="next-lesson-icon">
            <Clock3 aria-hidden="true" size={19} />
          </div>
          <p>UP NEXT · 10:30 AM</p>
          <h3>English Language</h3>
          <span>Primary 6 · Room 6</span>
          <button onClick={() => onNavigate("timetable")} type="button">
            Open timetable <ArrowRight aria-hidden="true" size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function AccountantDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Fees expected",
      value: money(school.feesExpected),
      detail: period === "term" ? "Term 1 invoices" : "Academic year",
      icon: Wallet,
    },
    {
      label: "Fees collected",
      value: money(school.feesCollected),
      detail: "Verified manual payments",
      icon: Banknote,
      trend: `${Math.round((school.feesCollected / school.feesExpected) * 100)}% collected`,
      direction: "up",
    },
    {
      label: "Outstanding",
      value: money(school.feesOutstanding),
      detail: "Across open invoices",
      icon: Receipt,
      trend: "Follow-up",
      direction: "down",
    },
    {
      label: "To verify",
      value: "6",
      detail: "Manual payment records",
      icon: ClipboardCheck,
      trend: "Needs review",
      direction: "down",
    },
  ];
  const payments: ListItem[] = [
    {
      title: "K. Mensah · Primary 6",
      detail: "Bank transfer · INV-02418",
      badge: money(1250),
      time: "9:42 am",
      tone: "green",
    },
    {
      title: "A. Owusu · JHS 2",
      detail: "Cash · INV-02405",
      badge: money(680),
      time: "Yesterday",
      tone: "blue",
    },
    {
      title: "E. Addo · Primary 4",
      detail: "Bank transfer · INV-02391",
      badge: money(950),
      time: "Yesterday",
      tone: "sand",
    },
  ];
  const invoices: ListItem[] = [
    {
      title: "Term 1 tuition balance",
      detail: "18 learner invoices",
      badge: money(18450),
      tone: "sand",
    },
    {
      title: "Learning materials",
      detail: "9 learner invoices",
      badge: money(6200),
      tone: "blue",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="A careful view of what is expected, received, and still outstanding."
        period={period}
        role="accountant"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <ActionRow actions={accountantActions} onNavigate={onNavigate} />
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => money(value)}
          id="accountant-collections"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[15600, 26400, 30500, 34800, 37200, school.feesCollected]}
          title="Fee collection"
          unit="GHS · manually verified payments"
          yearValues={[
            21800,
            49500,
            72900,
            104000,
            139500,
            school.feesCollected,
          ]}
        />
        <DetailList items={invoices} title="Unpaid invoices" />
      </div>
      <DetailList items={payments} title="Recent payment records" />
    </div>
  );
}

function ParentDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Children at school",
      value: "2",
      detail: "Primary 4 · JHS 1",
      icon: Users,
    },
    {
      label: "Attendance",
      value: "97.2%",
      detail: "Combined this term",
      icon: ClipboardCheck,
      trend: "+1.4%",
      direction: "up",
    },
    {
      label: "Homework to check",
      value: "3",
      detail: "Across both children",
      icon: ClipboardList,
      trend: "1 due today",
      direction: "down",
    },
    {
      label: "Fees balance",
      value: money(780),
      detail: "Combined school balance",
      icon: Wallet,
    },
  ];
  const assignments: ListItem[] = [
    {
      title: "Reading reflection",
      detail: "Ama · Primary 4 · English Language",
      time: "Due Thu",
      tone: "blue",
    },
    {
      title: "Fractions practice",
      detail: "Kojo · JHS 1 · Mathematics",
      time: "Due Fri",
      tone: "sand",
    },
    {
      title: "Local environment project",
      detail: "Kojo · JHS 1 · Social Studies",
      time: "Due Mon",
      tone: "green",
    },
  ];
  const familyEvents: ListItem[] = [
    {
      title: "Primary 4 family meeting",
      detail: "School hall · 2:30 pm",
      time: "12 Dec",
      tone: "blue",
    },
    {
      title: "JHS 1 mathematics assessment",
      detail: "Bring geometry set",
      time: "15 Dec",
      tone: "sand",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="Your children's learning, school life, and next steps."
        period={period}
        role="parent"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <div className="family-child-grid">
        <article className="family-child-card">
          <span className="family-child-avatar family-child-avatar--blue">
            AM
          </span>
          <div>
            <p>PRIMARY 4 · STREAM A</p>
            <h3>Ama Mensah</h3>
            <span>Class teacher · Mrs. Adjei</span>
          </div>
          <strong>
            97%<small>Attendance</small>
          </strong>
        </article>
        <article className="family-child-card">
          <span className="family-child-avatar family-child-avatar--sand">
            KM
          </span>
          <div>
            <p>JHS 1 · STREAM B</p>
            <h3>Kojo Mensah</h3>
            <span>Class teacher · Mr. Ofori</span>
          </div>
          <strong>
            98%<small>Attendance</small>
          </strong>
        </article>
      </div>
      <div className="dashboard-two-column">
        <DetailList items={assignments} title="Homework & assignments" />
        <DetailList items={familyEvents} title="School updates" />
      </div>
      <TrendChart
        formatter={(value) => `${value}%`}
        id="family-attendance"
        labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
        period={period}
        termValues={[95, 96, 97, 96, 98, 97]}
        title="Attendance over time"
        unit="Combined attendance"
        yearValues={[93, 94, 95, 96, 97, 97]}
      />
      <ActionRow
        actions={[
          {
            label: "View both profiles",
            detail: "Class and school details",
            icon: Users,
            view: "my-children",
          },
          {
            label: "Check fee balances",
            detail: "School payment history",
            icon: Receipt,
            view: "fees",
          },
          {
            label: "Open timetable",
            detail: "Upcoming class activities",
            icon: CalendarDays,
            view: "timetable",
          },
        ]}
        onNavigate={onNavigate}
      />
    </div>
  );
}

function StudentDashboard({
  school,
  period,
  userName,
  onNavigate,
}: RoleDashboardProps) {
  if (!school) return null;
  const metrics: Metric[] = [
    {
      label: "Attendance",
      value: "98%",
      detail: "Your attendance this term",
      icon: ClipboardCheck,
      trend: "On track",
      direction: "up",
    },
    {
      label: "Term progress",
      value: "82.4%",
      detail: "Current assessment average",
      icon: GraduationCap,
      trend: "+2.6%",
      direction: "up",
    },
    {
      label: "Assignments",
      value: "3",
      detail: "Still to complete",
      icon: ClipboardList,
      trend: "1 due today",
      direction: "down",
    },
    {
      label: "Next lesson",
      value: "10:30",
      detail: "Basic Science · JHS 1",
      icon: BookOpen,
    },
  ];
  const assignments: ListItem[] = [
    {
      title: "English language reading",
      detail: "Write a short reflection",
      time: "Due today",
      tone: "sand",
    },
    {
      title: "Mathematics: fractions",
      detail: "Complete practice questions 1–8",
      time: "Due Thu",
      tone: "blue",
    },
    {
      title: "Social Studies project",
      detail: "My local community",
      time: "Due Mon",
      tone: "green",
    },
  ];
  const classSchedule: ListItem[] = [
    {
      title: "English Language",
      detail: "Room 3 · Mrs. A. Frimpong",
      time: "8:00 am",
      tone: "blue",
    },
    {
      title: "Basic Science",
      detail: "Science room · Mr. K. Ofori",
      time: "10:30 am",
      tone: "green",
    },
    {
      title: "Mathematics",
      detail: "Room 3 · Mrs. A. Frimpong",
      time: "1:00 pm",
      tone: "sand",
    },
  ];

  return (
    <div className="role-dashboard">
      <DashboardIntro
        message="Your school day, learning progress, and what is coming up."
        period={period}
        role="student"
        school={school}
        userName={userName}
      />
      <MetricGrid metrics={metrics} />
      <div className="student-feature-card">
        <span className="student-feature-icon">
          <Clock3 aria-hidden="true" size={21} />
        </span>
        <div>
          <p>YOUR NEXT LESSON</p>
          <h3>Basic Science</h3>
          <span>10:30 am · Science room · Mr. K. Ofori</span>
        </div>
        <button onClick={() => onNavigate("timetable")} type="button">
          See timetable <ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>
      <div className="dashboard-two-column">
        <DetailList items={assignments} title="Assignments to complete" />
        <DetailList items={classSchedule} title="Today's timetable" />
      </div>
      <div className="dashboard-two-column">
        <TrendChart
          formatter={(value) => `${value}%`}
          id="student-progress"
          labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
          period={period}
          termValues={[74, 76, 78, 80, 81, 82.4]}
          title="My learning progress"
          unit="Assessment average"
          yearValues={[68, 71, 74, 77, 80, 82.4]}
        />
        <BarList
          items={[
            { label: "English Language", value: 85, display: "85%" },
            { label: "Mathematics", value: 82, display: "82%" },
            { label: "Basic Science", value: 78, display: "78%" },
          ]}
          title="Subjects this term"
        />
      </div>
      <ActionRow
        actions={[
          {
            label: "My assignments",
            detail: "Tasks and due dates",
            icon: ClipboardList,
            view: "assignments",
          },
          {
            label: "My class information",
            detail: "Subjects and classmates",
            icon: School,
            view: "my-learning",
          },
        ]}
        onNavigate={onNavigate}
      />
    </div>
  );
}

export function RoleDashboard(props: RoleDashboardProps) {
  switch (props.role) {
    case "super_admin":
      return <SuperAdminDashboard {...props} />;
    case "school_owner":
      return <OwnerDashboard {...props} />;
    case "school_administrator":
      return <SchoolAdminDashboard {...props} />;
    case "headteacher":
      return <HeadteacherDashboard {...props} />;
    case "teacher":
      return <TeacherDashboard {...props} />;
    case "accountant":
      return <AccountantDashboard {...props} />;
    case "parent":
      return <ParentDashboard {...props} />;
    case "student":
      return <StudentDashboard {...props} />;
    default: {
      const exhaustive: never = props.role;
      return exhaustive;
    }
  }
}

export function ModulePreview({
  view,
  role,
  onNavigate,
}: {
  view: WorkspaceViewId;
  role: RoleId;
  onNavigate: (view: WorkspaceViewId) => void;
}) {
  return (
    <section className="module-preview">
      <div className="module-preview-icon">
        <BookOpen aria-hidden="true" size={24} />
      </div>
      <p className="dashboard-eyebrow">{getRoleOption(role).shortLabel} view</p>
      <h2>{workspaceViews[view].title}</h2>
      <p>{workspaceViews[view].description}</p>
      <div className="module-preview-status">
        <span aria-hidden="true" className="demo-flag-dot" />
        Demonstration preview · no school records are connected
      </div>
      <button
        className="workspace-button workspace-button--secondary"
        onClick={() => onNavigate("dashboard")}
        type="button"
      >
        Return to dashboard <ArrowRight aria-hidden="true" size={16} />
      </button>
    </section>
  );
}
