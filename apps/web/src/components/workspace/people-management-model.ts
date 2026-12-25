import type { StudentGuardian } from "./student-management-model";

export type EmploymentType =
  "Full-time" | "Part-time" | "Contract" | "Temporary";
export type EmploymentStatus =
  "Active" | "On leave" | "Suspended" | "Resigned" | "Terminated" | "Retired";
export type EmployeeKind = "teacher" | "staff";

export interface EmployeeDocument {
  id: string;
  name: string;
  category: string;
  status: "Received" | "Pending verification" | "Verified";
}

export interface EmploymentHistoryEntry {
  id: string;
  effectiveDate: string;
  previousPosition: string;
  newPosition: string;
  previousStatus: EmploymentStatus;
  newStatus: EmploymentStatus;
  reason: string;
  notes: string;
  actor: string;
}

export interface EmployeeRecord {
  id: string;
  schoolId: string;
  kind: EmployeeKind;
  firstName: string;
  middleName: string;
  surname: string;
  gender: string;
  dateOfBirth: string;
  nationality: string;
  address: string;
  phone: string;
  email: string;
  photoName: string;
  photoUrl?: string;
  staffId: string;
  teacherId: string;
  highestQualification: string;
  teachingQualification: string;
  specialisation: string;
  qualifiedSubjects: string[];
  yearsExperience: number;
  previousEmployer: string;
  professionalRegistration: string;
  jobTitle: string;
  departmentId: string;
  employmentDate: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  assignedClasses: string[];
  assignedSubjects: string[];
  supervisor: string;
  responsibilities: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  qualifications: string[];
  documents: EmployeeDocument[];
  employmentHistory: EmploymentHistoryEntry[];
  activityHistory: string[];
  isDraft: boolean;
  isVerified: boolean;
}

export interface Department {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  headEmployeeId: string;
  isArchived: boolean;
}

export interface TeacherAssignment {
  id: string;
  schoolId: string;
  teacherId: string;
  className: string;
  subjects: string[];
  academicYear: string;
  term: string;
  isClassTeacher: boolean;
}

export interface GuardianRecord extends StudentGuardian {
  recordId: string;
  schoolId: string;
  studentId: string;
  studentName: string;
}

export interface StaffActivity {
  id: string;
  schoolId: string;
  actor: string;
  action: string;
  date: string;
}

export interface StaffEvent {
  id: string;
  schoolId: string;
  title: string;
  detail: string;
  date: string;
}

export type PeopleSection =
  | "overview"
  | "teachers"
  | "staff"
  | "guardians"
  | "departments"
  | "assignments"
  | "lifecycle";

export type EmployeeInput = Omit<
  EmployeeRecord,
  | "id"
  | "schoolId"
  | "staffId"
  | "teacherId"
  | "employmentHistory"
  | "activityHistory"
  | "isVerified"
> & {
  id?: string;
  schoolId: string;
};

const blankHistory: EmploymentHistoryEntry[] = [];

function employee(
  input: Omit<
    EmployeeRecord,
    "employmentHistory" | "activityHistory" | "isDraft" | "isVerified"
  >,
): EmployeeRecord {
  return {
    ...input,
    employmentHistory: [
      {
        id: `${input.id}-appointment`,
        effectiveDate: input.employmentDate || "2026-09-01",
        previousPosition: "Not employed",
        newPosition: input.jobTitle || "Position not recorded",
        previousStatus: input.status,
        newStatus: input.status,
        reason: "New employment",
        notes: "Initial appointment recorded in the school staff register.",
        actor: "School administration",
      },
      ...blankHistory,
    ],
    activityHistory: ["Profile created · 02 Sep 2026"],
    isDraft: false,
    isVerified: true,
  };
}

export const initialDepartments: Department[] = [
  {
    id: "ar-dept-administration",
    schoolId: "akwapim-ridge",
    name: "Administration",
    description: "School leadership and administration",
    headEmployeeId: "ar-staff-ama",
    isArchived: false,
  },
  {
    id: "ar-dept-academics",
    schoolId: "akwapim-ridge",
    name: "Academics",
    description: "Teaching, learning, and curriculum",
    headEmployeeId: "ar-teacher-kofi",
    isArchived: false,
  },
  {
    id: "ar-dept-finance",
    schoolId: "akwapim-ridge",
    name: "Finance",
    description: "School accounts and fee administration",
    headEmployeeId: "ar-staff-yaw",
    isArchived: false,
  },
  {
    id: "ar-dept-ict",
    schoolId: "akwapim-ridge",
    name: "ICT",
    description: "Information and learning technology",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "ar-dept-library",
    schoolId: "akwapim-ridge",
    name: "Library",
    description: "Library and reading services",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "ar-dept-operations",
    schoolId: "akwapim-ridge",
    name: "Operations",
    description: "Facilities and school operations",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "ar-dept-student-affairs",
    schoolId: "akwapim-ridge",
    name: "Student Affairs",
    description: "Learner wellbeing and support",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "cc-dept-administration",
    schoolId: "cape-coast-horizon",
    name: "Administration",
    description: "School leadership and administration",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "cc-dept-academics",
    schoolId: "cape-coast-horizon",
    name: "Academics",
    description: "Teaching, learning, and curriculum",
    headEmployeeId: "",
    isArchived: false,
  },
  {
    id: "cc-dept-finance",
    schoolId: "cape-coast-horizon",
    name: "Finance",
    description: "School accounts and fee administration",
    headEmployeeId: "",
    isArchived: false,
  },
];

export const initialEmployees: EmployeeRecord[] = [
  employee({
    id: "ar-teacher-kofi",
    schoolId: "akwapim-ridge",
    kind: "teacher",
    firstName: "Kofi",
    middleName: "Kwame",
    surname: "Asare",
    gender: "Male",
    dateOfBirth: "1985-06-18",
    nationality: "Ghanaian",
    address: "Mamfe, Eastern Region",
    phone: "+233 24 555 0210",
    email: "kofi.asare@example.test",
    photoName: "",
    staffId: "AR-STA-0048",
    teacherId: "AR-TCH-0018",
    highestQualification: "Bachelor of Education",
    teachingQualification: "B.Ed. Basic Education",
    specialisation: "Mathematics education",
    qualifiedSubjects: ["Mathematics", "Science"],
    yearsExperience: 12,
    previousEmployer: "Aburi Presby Basic School",
    professionalRegistration: "NTC licence · 2021",
    jobTitle: "Headteacher",
    departmentId: "ar-dept-academics",
    employmentDate: "2018-09-01",
    employmentType: "Full-time",
    status: "Active",
    assignedClasses: ["Primary 6 A", "JHS 1 A"],
    assignedSubjects: ["Mathematics", "Science"],
    supervisor: "School Board",
    responsibilities: "Academic leadership and curriculum oversight",
    emergencyContactName: "Akua Asare",
    emergencyContactPhone: "+233 24 555 0220",
    qualifications: ["B.Ed. Basic Education", "Diploma in Education"],
    documents: [
      {
        id: "doc-kofi-licence",
        name: "NTC licence",
        category: "Registration",
        status: "Verified",
      },
      {
        id: "doc-kofi-cv",
        name: "Professional CV",
        category: "Employment",
        status: "Received",
      },
    ],
  }),
  employee({
    id: "ar-teacher-abena",
    schoolId: "akwapim-ridge",
    kind: "teacher",
    firstName: "Abena",
    middleName: "Serwaa",
    surname: "Frimpong",
    gender: "Female",
    dateOfBirth: "1992-11-07",
    nationality: "Ghanaian",
    address: "Akropong, Eastern Region",
    phone: "+233 20 555 0211",
    email: "abena.frimpong@example.test",
    photoName: "",
    staffId: "AR-STA-0049",
    teacherId: "AR-TCH-0021",
    highestQualification: "Bachelor of Education",
    teachingQualification: "B.Ed. Primary Education",
    specialisation: "Literacy and language",
    qualifiedSubjects: ["English Language", "Social Studies"],
    yearsExperience: 8,
    previousEmployer: "Bright Steps Academy",
    professionalRegistration: "NTC licence · 2018",
    jobTitle: "Class Teacher",
    departmentId: "ar-dept-academics",
    employmentDate: "2020-09-01",
    employmentType: "Full-time",
    status: "Active",
    assignedClasses: ["Primary 5 A"],
    assignedSubjects: ["English Language", "Social Studies"],
    supervisor: "Kofi Asare",
    responsibilities: "Class teaching and learner progress reviews",
    emergencyContactName: "Kwame Frimpong",
    emergencyContactPhone: "+233 50 555 0212",
    qualifications: ["B.Ed. Primary Education"],
    documents: [
      {
        id: "doc-abena-licence",
        name: "NTC licence",
        category: "Registration",
        status: "Verified",
      },
    ],
  }),
  employee({
    id: "ar-teacher-akua",
    schoolId: "akwapim-ridge",
    kind: "teacher",
    firstName: "Akua",
    middleName: "Yaa",
    surname: "Ofori",
    gender: "Female",
    dateOfBirth: "1990-03-22",
    nationality: "Ghanaian",
    address: "Amanokrom, Eastern Region",
    phone: "+233 55 555 0213",
    email: "akua.ofori@example.test",
    photoName: "",
    staffId: "AR-STA-0050",
    teacherId: "AR-TCH-0024",
    highestQualification: "Diploma in Basic Education",
    teachingQualification: "DBE",
    specialisation: "Early childhood education",
    qualifiedSubjects: ["Creative Arts", "Our World Our People"],
    yearsExperience: 6,
    previousEmployer: "Little Learners Centre",
    professionalRegistration: "NTC licence · 2020",
    jobTitle: "KG Teacher",
    departmentId: "ar-dept-academics",
    employmentDate: "2021-01-11",
    employmentType: "Full-time",
    status: "On leave",
    assignedClasses: ["KG 2 A"],
    assignedSubjects: ["Creative Arts", "Our World Our People"],
    supervisor: "Kofi Asare",
    responsibilities: "Early years learning and classroom care",
    emergencyContactName: "Yaw Ofori",
    emergencyContactPhone: "+233 27 555 0214",
    qualifications: ["Diploma in Basic Education"],
    documents: [],
  }),
  employee({
    id: "ar-teacher-yaw",
    schoolId: "akwapim-ridge",
    kind: "teacher",
    firstName: "Yaw",
    middleName: "",
    surname: "Nyarko",
    gender: "Male",
    dateOfBirth: "1988-08-14",
    nationality: "Ghanaian",
    address: "Larteh, Eastern Region",
    phone: "+233 24 555 0215",
    email: "yaw.nyarko@example.test",
    photoName: "",
    staffId: "AR-STA-0051",
    teacherId: "AR-TCH-0027",
    highestQualification: "Bachelor of Arts",
    teachingQualification: "Postgraduate Diploma in Education",
    specialisation: "Computing",
    qualifiedSubjects: ["ICT", "Mathematics"],
    yearsExperience: 4,
    previousEmployer: "",
    professionalRegistration: "",
    jobTitle: "ICT Teacher",
    departmentId: "ar-dept-academics",
    employmentDate: "2023-09-01",
    employmentType: "Contract",
    status: "Active",
    assignedClasses: ["JHS 2 A"],
    assignedSubjects: ["ICT", "Mathematics"],
    supervisor: "Kofi Asare",
    responsibilities: "ICT instruction and computer lab supervision",
    emergencyContactName: "Ama Nyarko",
    emergencyContactPhone: "+233 24 555 0216",
    qualifications: ["B.A. Information Studies", "PGDE"],
    documents: [
      {
        id: "doc-yaw-cv",
        name: "Professional CV",
        category: "Employment",
        status: "Pending verification",
      },
    ],
  }),
  employee({
    id: "ar-staff-ama",
    schoolId: "akwapim-ridge",
    kind: "staff",
    firstName: "Ama",
    middleName: "Akua",
    surname: "Mensah",
    gender: "Female",
    dateOfBirth: "1983-01-30",
    nationality: "Ghanaian",
    address: "Aburi, Eastern Region",
    phone: "+233 24 555 0221",
    email: "ama.mensah@example.test",
    photoName: "",
    staffId: "AR-STA-0032",
    teacherId: "",
    highestQualification: "Bachelor of Arts",
    teachingQualification: "",
    specialisation: "",
    qualifiedSubjects: [],
    yearsExperience: 14,
    previousEmployer: "Eastern Regional Education Office",
    professionalRegistration: "",
    jobTitle: "School Administrator",
    departmentId: "ar-dept-administration",
    employmentDate: "2016-09-01",
    employmentType: "Full-time",
    status: "Active",
    assignedClasses: [],
    assignedSubjects: [],
    supervisor: "Kofi Asare",
    responsibilities: "Staff records, admissions, and school administration",
    emergencyContactName: "Nana Mensah",
    emergencyContactPhone: "+233 20 555 0222",
    qualifications: ["B.A. Public Administration"],
    documents: [],
  }),
  employee({
    id: "ar-staff-yaw",
    schoolId: "akwapim-ridge",
    kind: "staff",
    firstName: "Yaw",
    middleName: "Kofi",
    surname: "Appiah",
    gender: "Male",
    dateOfBirth: "1987-04-04",
    nationality: "Ghanaian",
    address: "Nsawam, Eastern Region",
    phone: "+233 50 555 0223",
    email: "yaw.appiah@example.test",
    photoName: "",
    staffId: "AR-STA-0038",
    teacherId: "",
    highestQualification: "HND Accounting",
    teachingQualification: "",
    specialisation: "",
    qualifiedSubjects: [],
    yearsExperience: 9,
    previousEmployer: "Akwapim Rural Bank",
    professionalRegistration: "",
    jobTitle: "Accountant",
    departmentId: "ar-dept-finance",
    employmentDate: "2019-01-07",
    employmentType: "Full-time",
    status: "Active",
    assignedClasses: [],
    assignedSubjects: [],
    supervisor: "Ama Mensah",
    responsibilities: "Fee accounting, receipts, and monthly reconciliation",
    emergencyContactName: "Adwoa Appiah",
    emergencyContactPhone: "+233 27 555 0224",
    qualifications: ["HND Accounting"],
    documents: [],
  }),
  employee({
    id: "cc-teacher-kwesi",
    schoolId: "cape-coast-horizon",
    kind: "teacher",
    firstName: "Kwesi",
    middleName: "",
    surname: "Mensah",
    gender: "Male",
    dateOfBirth: "1989-05-12",
    nationality: "Ghanaian",
    address: "Cape Coast, Central Region",
    phone: "+233 24 555 0310",
    email: "kwesi.mensah@example.test",
    photoName: "",
    staffId: "CH-STA-0036",
    teacherId: "CH-TCH-0014",
    highestQualification: "Bachelor of Education",
    teachingQualification: "B.Ed. Science",
    specialisation: "Science education",
    qualifiedSubjects: ["Science", "Mathematics"],
    yearsExperience: 10,
    previousEmployer: "Mfantsipim Basic School",
    professionalRegistration: "NTC licence · 2017",
    jobTitle: "Science Teacher",
    departmentId: "cc-dept-academics",
    employmentDate: "2019-09-01",
    employmentType: "Full-time",
    status: "Active",
    assignedClasses: ["Primary 6 A"],
    assignedSubjects: ["Science", "Mathematics"],
    supervisor: "School Administrator",
    responsibilities: "Science teaching and practical learning",
    emergencyContactName: "Akosua Mensah",
    emergencyContactPhone: "+233 55 555 0311",
    qualifications: ["B.Ed. Science"],
    documents: [],
  }),
  employee({
    id: "cc-staff-esi",
    schoolId: "cape-coast-horizon",
    kind: "staff",
    firstName: "Esi",
    middleName: "Ama",
    surname: "Quayson",
    gender: "Female",
    dateOfBirth: "1991-12-10",
    nationality: "Ghanaian",
    address: "Cape Coast, Central Region",
    phone: "+233 20 555 0312",
    email: "esi.quayson@example.test",
    photoName: "",
    staffId: "CH-STA-0028",
    teacherId: "",
    highestQualification: "Diploma in Library Studies",
    teachingQualification: "",
    specialisation: "",
    qualifiedSubjects: [],
    yearsExperience: 5,
    previousEmployer: "",
    professionalRegistration: "",
    jobTitle: "Librarian",
    departmentId: "cc-dept-administration",
    employmentDate: "2022-01-10",
    employmentType: "Part-time",
    status: "Active",
    assignedClasses: [],
    assignedSubjects: [],
    supervisor: "School Administrator",
    responsibilities: "Library services and reading programme coordination",
    emergencyContactName: "Kofi Quayson",
    emergencyContactPhone: "+233 24 555 0313",
    qualifications: ["Diploma in Library Studies"],
    documents: [],
  }),
  {
    ...employee({
      id: "ar-staff-akosua",
      schoolId: "akwapim-ridge",
      kind: "staff",
      firstName: "Akosua",
      middleName: "Adwoa",
      surname: "Nyarko",
      gender: "Female",
      dateOfBirth: "1993-07-26",
      nationality: "Ghanaian",
      address: "Aburi, Eastern Region",
      phone: "+233 27 555 0225",
      email: "akosua.nyarko@example.test",
      photoName: "",
      staffId: "AR-STA-0052",
      teacherId: "",
      highestQualification: "Class 2 Driver's Licence",
      teachingQualification: "",
      specialisation: "",
      qualifiedSubjects: [],
      yearsExperience: 7,
      previousEmployer: "Aburi Transport Cooperative",
      professionalRegistration: "",
      jobTitle: "Driver",
      departmentId: "ar-dept-operations",
      employmentDate: "2026-12-10",
      employmentType: "Full-time",
      status: "Active",
      assignedClasses: [],
      assignedSubjects: [],
      supervisor: "Ama Mensah",
      responsibilities: "School transport and vehicle checks",
      emergencyContactName: "Kwame Nyarko",
      emergencyContactPhone: "+233 24 555 0226",
      qualifications: ["Class 2 Driver's Licence"],
      documents: [
        {
          id: "doc-akosua-licence",
          name: "Driver's licence",
          category: "Employment",
          status: "Pending verification",
        },
      ],
    }),
    activityHistory: ["Registration created · 2026-12-18"],
    isVerified: false,
  },
  {
    ...employee({
      id: "ar-staff-kwame-draft",
      schoolId: "akwapim-ridge",
      kind: "staff",
      firstName: "Kwame",
      middleName: "",
      surname: "Asante",
      gender: "",
      dateOfBirth: "",
      nationality: "Ghanaian",
      address: "",
      phone: "",
      email: "",
      photoName: "",
      staffId: "AR-STA-0053",
      teacherId: "",
      highestQualification: "",
      teachingQualification: "",
      specialisation: "",
      qualifiedSubjects: [],
      yearsExperience: 0,
      previousEmployer: "",
      professionalRegistration: "",
      jobTitle: "Security Personnel",
      departmentId: "",
      employmentDate: "",
      employmentType: "Full-time",
      status: "Active",
      assignedClasses: [],
      assignedSubjects: [],
      supervisor: "",
      responsibilities: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      qualifications: [],
      documents: [],
    }),
    activityHistory: ["Registration draft saved · 2026-12-20"],
    employmentHistory: [],
    isDraft: true,
    isVerified: false,
  },
];

export const initialAssignments: TeacherAssignment[] = [
  {
    id: "assignment-ar-kofi-p6",
    schoolId: "akwapim-ridge",
    teacherId: "ar-teacher-kofi",
    className: "Primary 6 A",
    subjects: ["Mathematics", "Science"],
    academicYear: "2026/27",
    term: "Term 1",
    isClassTeacher: true,
  },
  {
    id: "assignment-ar-abena-p5",
    schoolId: "akwapim-ridge",
    teacherId: "ar-teacher-abena",
    className: "Primary 5 A",
    subjects: ["English Language", "Social Studies"],
    academicYear: "2026/27",
    term: "Term 1",
    isClassTeacher: true,
  },
  {
    id: "assignment-ar-kofi-jhs1",
    schoolId: "akwapim-ridge",
    teacherId: "ar-teacher-kofi",
    className: "JHS 1 A",
    subjects: ["Mathematics", "Science"],
    academicYear: "2026/27",
    term: "Term 1",
    isClassTeacher: false,
  },
  {
    id: "assignment-ar-akua-kg2",
    schoolId: "akwapim-ridge",
    teacherId: "ar-teacher-akua",
    className: "KG 2 A",
    subjects: ["Creative Arts", "Our World Our People"],
    academicYear: "2026/27",
    term: "Term 1",
    isClassTeacher: true,
  },
  {
    id: "assignment-ar-yaw-jhs2",
    schoolId: "akwapim-ridge",
    teacherId: "ar-teacher-yaw",
    className: "JHS 2 A",
    subjects: ["ICT", "Mathematics"],
    academicYear: "2026/27",
    term: "Term 1",
    isClassTeacher: true,
  },
];

export const initialStaffEvents: StaffEvent[] = [
  {
    id: "staff-event-ntc",
    schoolId: "akwapim-ridge",
    title: "NTC licence renewals",
    detail: "2 teacher records need an updated licence",
    date: "2027-01-15",
  },
  {
    id: "staff-event-review",
    schoolId: "akwapim-ridge",
    title: "Term staff review",
    detail: "Academic department · staff room",
    date: "2027-01-20",
  },
  {
    id: "staff-event-orientation",
    schoolId: "cape-coast-horizon",
    title: "New staff orientation",
    detail: "Administration block",
    date: "2027-01-08",
  },
];

export function fullEmployeeName(
  person: Pick<EmployeeRecord, "firstName" | "middleName" | "surname">,
) {
  return [person.firstName, person.middleName, person.surname]
    .filter(Boolean)
    .join(" ");
}
