import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Banknote,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ChartNoAxesCombined,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  MessageSquareText,
  Receipt,
  School,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

export const roleOptions = [
  {
    id: "super_admin",
    label: "Platform Super Administrator",
    shortLabel: "Platform admin",
    workspace: "Platform workspace",
    description: "Platform-wide school operations and oversight.",
    scope: "platform",
  },
  {
    id: "school_owner",
    label: "School Owner",
    shortLabel: "School owner",
    workspace: "School workspace",
    description: "A school-wide view of people, learning, and finances.",
    scope: "school",
  },
  {
    id: "school_administrator",
    label: "School Administrator",
    shortLabel: "School admin",
    workspace: "School workspace",
    description: "Day-to-day school administration and coordination.",
    scope: "school",
  },
  {
    id: "headteacher",
    label: "Headteacher / Principal",
    shortLabel: "Headteacher",
    workspace: "School workspace",
    description: "Academic leadership and school-wide progress.",
    scope: "school",
  },
  {
    id: "teacher",
    label: "Teacher",
    shortLabel: "Teacher",
    workspace: "Teacher workspace",
    description: "Classes, lessons, attendance, and assessment work.",
    scope: "school",
  },
  {
    id: "accountant",
    label: "Accountant",
    shortLabel: "Accountant",
    workspace: "Finance workspace",
    description: "Fee collection, invoices, and verified payments.",
    scope: "school",
  },
  {
    id: "parent",
    label: "Parent / Guardian",
    shortLabel: "Parent",
    workspace: "Family portal",
    description: "A connected view of your children's school life.",
    scope: "school",
  },
  {
    id: "student",
    label: "Student",
    shortLabel: "Student",
    workspace: "Student portal",
    description: "Your learning, timetable, and upcoming school work.",
    scope: "school",
  },
] as const;

export type RoleId = (typeof roleOptions)[number]["id"];

export type WorkspaceViewId =
  | "dashboard"
  | "schools"
  | "registrations"
  | "activity"
  | "subscriptions"
  | "revenue"
  | "students"
  | "admissions"
  | "parents"
  | "staff"
  | "academic-year"
  | "classes"
  | "subjects"
  | "curriculum"
  | "calendar"
  | "academic-reports"
  | "attendance"
  | "timetable"
  | "exams"
  | "results"
  | "assignments"
  | "fees"
  | "invoices"
  | "payments"
  | "communications"
  | "reports"
  | "settings"
  | "my-children"
  | "my-learning"
  | "my-classes";

export interface WorkspaceNavItem {
  id: WorkspaceViewId;
  label: string;
  icon: LucideIcon;
}

export interface WorkspaceNavGroup {
  label: string;
  items: WorkspaceNavItem[];
}

export interface DemoSchool {
  id: string;
  name: string;
  initials: string;
  region: string;
  students: number;
  staff: number;
  attendance: number;
  feesExpected: number;
  feesCollected: number;
  feesOutstanding: number;
}

export interface DemoUser {
  name: string;
  title: string;
  initials: string;
  schoolIds: string[];
}

export const demoSchools: DemoSchool[] = [
  {
    id: "akwapim-ridge",
    name: "Akwapim Ridge Basic School",
    initials: "AR",
    region: "Eastern Region",
    students: 842,
    staff: 48,
    attendance: 93.4,
    feesExpected: 238400,
    feesCollected: 181250,
    feesOutstanding: 57150,
  },
  {
    id: "cape-coast-horizon",
    name: "Cape Coast Horizon Academy",
    initials: "CH",
    region: "Central Region",
    students: 618,
    staff: 36,
    attendance: 96.2,
    feesExpected: 184800,
    feesCollected: 157400,
    feesOutstanding: 27400,
  },
];

export const demoUsers: Record<RoleId, DemoUser> = {
  super_admin: {
    name: "Nana Owusu",
    title: "Platform administrator",
    initials: "NO",
    schoolIds: [],
  },
  school_owner: {
    name: "Akosua Mensah",
    title: "School owner",
    initials: "AM",
    schoolIds: ["akwapim-ridge", "cape-coast-horizon"],
  },
  school_administrator: {
    name: "Esi Boateng",
    title: "School administrator",
    initials: "EB",
    schoolIds: ["akwapim-ridge"],
  },
  headteacher: {
    name: "Kofi Asare",
    title: "Headteacher",
    initials: "KA",
    schoolIds: ["akwapim-ridge"],
  },
  teacher: {
    name: "Abena Frimpong",
    title: "Class teacher",
    initials: "AF",
    schoolIds: ["akwapim-ridge"],
  },
  accountant: {
    name: "Yaw Appiah",
    title: "School accountant",
    initials: "YA",
    schoolIds: ["akwapim-ridge"],
  },
  parent: {
    name: "Ama Mensah",
    title: "Parent / guardian",
    initials: "AM",
    schoolIds: ["akwapim-ridge"],
  },
  student: {
    name: "Kwame Mensah",
    title: "Student · Primary 6",
    initials: "KM",
    schoolIds: ["akwapim-ridge"],
  },
};

const item = (
  id: WorkspaceViewId,
  label: string,
  icon: LucideIcon,
): WorkspaceNavItem => ({ id, label, icon });

const navigation: Record<RoleId, WorkspaceNavGroup[]> = {
  super_admin: [
    {
      label: "Platform",
      items: [
        item("dashboard", "Overview", Home),
        item("schools", "School directory", School),
        item("registrations", "New registrations", UserPlus),
      ],
    },
    {
      label: "Insights",
      items: [
        item("activity", "Platform activity", Activity),
        item("subscriptions", "Subscriptions", ShieldCheck),
        item("revenue", "Platform revenue", Banknote),
        item("reports", "Reports", ChartNoAxesCombined),
      ],
    },
    {
      label: "System",
      items: [item("settings", "Platform settings", Settings)],
    },
  ],
  school_owner: [
    { label: "Overview", items: [item("dashboard", "Dashboard", Home)] },
    {
      label: "People",
      items: [
        item("students", "Students", GraduationCap),
        item("admissions", "Admissions", UserPlus),
        item("parents", "Parents & guardians", Users),
        item("staff", "Teachers & staff", BookOpen),
      ],
    },
    {
      label: "Academics",
      items: [
        item("academic-year", "Academic years", CalendarRange),
        item("classes", "Classes & subjects", BookOpen),
        item("subjects", "Subjects", BookOpen),
        item("curriculum", "Curriculum", ClipboardList),
        item("calendar", "Academic calendar", CalendarDays),
        item("attendance", "Attendance", ClipboardCheck),
        item("timetable", "Timetable", CalendarDays),
        item("exams", "Examinations", ClipboardList),
        item("results", "Results & reports", FileText),
        item("assignments", "Teacher assignments", Users),
        item("academic-reports", "Academic reports", ChartNoAxesCombined),
      ],
    },
    {
      label: "Operations",
      items: [
        item("fees", "Fees overview", Wallet),
        item("invoices", "Invoices", FileText),
        item("payments", "Payments & receipts", Receipt),
        item("communications", "Communications", MessageSquareText),
        item("reports", "Reports & analytics", ChartNoAxesCombined),
        item("settings", "School settings", Settings),
      ],
    },
  ],
  school_administrator: [
    { label: "Overview", items: [item("dashboard", "Dashboard", Home)] },
    {
      label: "People",
      items: [
        item("students", "Students", GraduationCap),
        item("admissions", "Admissions", UserPlus),
        item("parents", "Parents & guardians", Users),
        item("staff", "Teachers & staff", BookOpen),
      ],
    },
    {
      label: "Academics",
      items: [
        item("academic-year", "Academic years", CalendarRange),
        item("classes", "Classes & subjects", BookOpen),
        item("subjects", "Subjects", BookOpen),
        item("curriculum", "Curriculum", ClipboardList),
        item("calendar", "Academic calendar", CalendarDays),
        item("attendance", "Attendance", ClipboardCheck),
        item("timetable", "Timetable", CalendarDays),
        item("exams", "Examinations", ClipboardList),
        item("results", "Results & reports", FileText),
        item("assignments", "Teacher assignments", Users),
        item("academic-reports", "Academic reports", ChartNoAxesCombined),
      ],
    },
    {
      label: "Operations",
      items: [
        item("fees", "Fees overview", Wallet),
        item("communications", "Communications", MessageSquareText),
        item("reports", "Reports & analytics", ChartNoAxesCombined),
        item("settings", "School settings", Settings),
      ],
    },
  ],
  headteacher: [
    { label: "Overview", items: [item("dashboard", "Dashboard", Home)] },
    {
      label: "School",
      items: [
        item("students", "Students", GraduationCap),
        item("admissions", "Admissions", UserPlus),
        item("staff", "Teachers & staff", BookOpen),
        item("classes", "Classes & subjects", School),
        item("attendance", "Attendance", ClipboardCheck),
      ],
    },
    {
      label: "Academic leadership",
      items: [
        item("academic-year", "Academic calendar", CalendarRange),
        item("classes", "Classes & streams", School),
        item("subjects", "Subjects", BookOpen),
        item("assignments", "Teacher assignments", Users),
        item("calendar", "School calendar", CalendarDays),
        item("timetable", "Timetable", CalendarDays),
        item("exams", "Examinations", ClipboardList),
        item("results", "Results & reports", FileText),
        item("academic-reports", "Academic reports", ChartNoAxesCombined),
        item("communications", "Announcements", MessageSquareText),
        item("reports", "Reports & analytics", ChartNoAxesCombined),
      ],
    },
  ],
  teacher: [
    { label: "My workspace", items: [item("dashboard", "Dashboard", Home)] },
    {
      label: "Teaching",
      items: [
        item("my-classes", "My classes", School),
        item("students", "My students", GraduationCap),
        item("attendance", "Class attendance", ClipboardCheck),
        item("timetable", "My timetable", CalendarDays),
        item("assignments", "Assignments", ClipboardList),
        item("exams", "Assessments", FileText),
        item("results", "Student progress", ChartNoAxesCombined),
        item("communications", "Announcements", MessageSquareText),
      ],
    },
  ],
  accountant: [
    { label: "Overview", items: [item("dashboard", "Dashboard", Home)] },
    {
      label: "Finance",
      items: [
        item("fees", "Fee collection", Wallet),
        item("invoices", "Invoices", FileText),
        item("payments", "Payments & receipts", Receipt),
        item("reports", "Financial reports", ChartNoAxesCombined),
      ],
    },
    {
      label: "School",
      items: [
        item("classes", "Academic information", School),
        item("academic-reports", "Academic reports", ChartNoAxesCombined),
        item("communications", "Announcements", MessageSquareText),
      ],
    },
  ],
  parent: [
    { label: "Family", items: [item("dashboard", "Overview", Home)] },
    {
      label: "My children",
      items: [
        item("my-children", "Child profiles", Users),
        item("attendance", "Attendance", ClipboardCheck),
        item("results", "Results & progress", ChartNoAxesCombined),
        item("fees", "Fees & balances", Wallet),
        item("payments", "Payment history", Receipt),
        item("assignments", "Homework", ClipboardList),
        item("timetable", "Timetable", CalendarDays),
        item("communications", "Announcements", MessageSquareText),
      ],
    },
  ],
  student: [
    { label: "My school", items: [item("dashboard", "Overview", Home)] },
    {
      label: "My learning",
      items: [
        item("my-learning", "Learning progress", BookOpen),
        item("timetable", "My timetable", CalendarDays),
        item("attendance", "Attendance", ClipboardCheck),
        item("results", "Results", ChartNoAxesCombined),
        item("assignments", "Homework & assignments", ClipboardList),
        item("communications", "Announcements", MessageSquareText),
      ],
    },
  ],
};

export const workspaceViews: Record<
  WorkspaceViewId,
  { title: string; description: string }
> = {
  dashboard: {
    title: "Dashboard",
    description: "Your role-specific view of the school day.",
  },
  schools: {
    title: "School directory",
    description: "A platform-wide directory for authorized administrators.",
  },
  registrations: {
    title: "New registrations",
    description: "Review schools that have requested to join the platform.",
  },
  activity: {
    title: "Platform activity",
    description: "Recent activity across the SMIS platform.",
  },
  subscriptions: {
    title: "Subscriptions",
    description: "Subscription status and renewal overview.",
  },
  revenue: {
    title: "Platform revenue",
    description: "A summary of platform-level revenue.",
  },
  students: {
    title: "Students",
    description: "Student records for your active school.",
  },
  admissions: {
    title: "Admissions",
    description: "Manage interest and new learner admissions.",
  },
  parents: {
    title: "Parents & guardians",
    description: "The trusted adults connected to learners.",
  },
  staff: {
    title: "People management",
    description:
      "Manage teachers, school staff, parents, guardians, and employment.",
  },
  "academic-year": {
    title: "Academic years",
    description: "Configure the school year and term calendar.",
  },
  classes: {
    title: "Classes & subjects",
    description: "Class levels, streams, and subject organisation.",
  },
  subjects: {
    title: "Subject management",
    description: "Configure the school subject catalogue and class offerings.",
  },
  curriculum: {
    title: "Curriculum",
    description: "Organise subjects and learning areas by educational level.",
  },
  calendar: {
    title: "Academic calendar",
    description: "School events, examinations, holidays and vacations.",
  },
  "academic-reports": {
    title: "Academic reports",
    description: "Enrolment, occupancy, subject and assignment overview.",
  },
  attendance: {
    title: "Attendance",
    description: "Attendance records and follow-up for your role.",
  },
  timetable: {
    title: "Timetable",
    description: "Lessons and school activities by day and period.",
  },
  exams: {
    title: "Examinations & assessments",
    description: "Assessment periods, entries, and review.",
  },
  results: {
    title: "Results & report cards",
    description: "Academic progress and printable reporting.",
  },
  assignments: {
    title: "Assignments & homework",
    description: "Classwork, homework, and upcoming due dates.",
  },
  fees: {
    title: "Fees & balances",
    description: "Fee expectations, collections, and balances.",
  },
  invoices: {
    title: "Invoices",
    description: "Student invoices and outstanding items.",
  },
  payments: {
    title: "Payments & receipts",
    description: "Manually recorded and verified school payments.",
  },
  communications: {
    title: "Communications",
    description: "School announcements and role-relevant messages.",
  },
  reports: {
    title: "Reports & analytics",
    description: "A role-appropriate summary of school information.",
  },
  settings: {
    title: "Settings",
    description: "Workspace settings available to your role.",
  },
  "my-children": {
    title: "My children",
    description: "Profiles and school information for your children.",
  },
  "my-learning": {
    title: "My learning",
    description: "Your classwork, progress, and academic resources.",
  },
  "my-classes": {
    title: "My classes",
    description: "Classes and subjects assigned to you.",
  },
};

export function getNavigationForRole(role: RoleId): WorkspaceNavGroup[] {
  return navigation[role];
}

export function getRoleOption(role: RoleId) {
  return roleOptions.find((option) => option.id === role)!;
}

export function getVisibleNavigation(role: RoleId): WorkspaceNavItem[] {
  return navigation[role].flatMap((group) => group.items);
}
