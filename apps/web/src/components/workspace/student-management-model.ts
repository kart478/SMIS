export type StudentStatus =
  | "active"
  | "pending_placement"
  | "transferred"
  | "withdrawn"
  | "archived"
  | "completed";

export type AdmissionStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "waitlisted"
  | "enrolled"
  | "cancelled";

export type AdmissionTerm = "Term 1" | "Term 2" | "Term 3";
export type EducationalLevel = "KG" | "Primary" | "JHS";
export type Gender = "Female" | "Male" | "Prefer not to say";
export type StudentManagementSection =
  | "overview"
  | "admissions"
  | "directory"
  | "registration"
  | "placement"
  | "progression"
  | "lifecycle"
  | "imports"
  | "reports"
  | "settings";
export type ProgressionApprovalPolicy =
  "headteacher_review" | "administrator_review";

export type DocumentCategory =
  | "Birth certificate"
  | "Previous school report"
  | "Passport photograph"
  | "Transfer certificate"
  | "Other";

export interface StudentGuardian {
  id: string;
  fullName: string;
  relationship: string;
  phone: string;
  email: string;
  address: string;
  occupation: string;
  isPrimary: boolean;
  isEmergencyContact: boolean;
}

export interface StudentDocument {
  id: string;
  name: string;
  category: DocumentCategory;
  uploadedAt: string;
  status: "Received" | "Pending review" | "Verified";
  objectUrl?: string;
}

export interface StudentHistoryEvent {
  id: string;
  type:
    | "admission"
    | "placement"
    | "promotion"
    | "class_change"
    | "transfer"
    | "withdrawal"
    | "archive"
    | "record_update"
    | "completion";
  title: string;
  detail: string;
  date: string;
  actor: string;
}

export interface StudentClassHistory {
  id: string;
  classId: string;
  className: string;
  academicYear: string;
  term: AdmissionTerm;
  startedAt: string;
  endedAt?: string;
  changeType:
    "admission" | "promotion" | "transfer" | "retention" | "placement";
}

export interface StudentRecord {
  id: string;
  schoolId: string;
  admissionNumber: string;
  firstName: string;
  middleName: string;
  surname: string;
  dateOfBirth: string;
  gender: Gender;
  nationality: string;
  address: string;
  previousSchool: string;
  previousClass: string;
  admissionDate: string;
  admissionYear: string;
  admissionTerm: AdmissionTerm;
  academicYear: string;
  currentTerm: AdmissionTerm;
  level: EducationalLevel;
  classId: string;
  className: string;
  status: StudentStatus;
  guardians: StudentGuardian[];
  documents: StudentDocument[];
  classHistory: StudentClassHistory[];
  history: StudentHistoryEvent[];
  transferDestination?: string;
  transferReason?: string;
  withdrawalReason?: string;
  withdrawalDate?: string;
  notes: string;
}

export interface ApplicantInformation {
  firstName: string;
  middleName: string;
  surname: string;
  dateOfBirth: string;
  gender: Gender | "";
  nationality: string;
  address: string;
  previousSchool: string;
  previousClass: string;
  proposedClassId: string;
  academicYear: string;
  admissionTerm: AdmissionTerm;
  guardians: StudentGuardian[];
  documents: StudentDocument[];
}

export interface AdmissionApplication {
  id: string;
  schoolId: string;
  reference: string;
  applicant: ApplicantInformation;
  status: AdmissionStatus;
  administrativeNotes: string[];
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BasicSchoolClass {
  id: string;
  name: string;
  level: EducationalLevel;
  grade: string;
  stream: string;
  capacity: number;
}

export interface AdmissionNumberSetting {
  schoolId: string;
  schoolCode: string;
  format: string;
}

export const CURRENT_ACADEMIC_YEAR = "2026/27";
export const CURRENT_ADMISSION_TERM: AdmissionTerm = "Term 1";
export const DEFAULT_ADMISSION_NUMBER_FORMAT =
  "{school}/{year}/{sequence:0000}";

const streams = ["A", "B"];
const gradeDefinitions: { level: EducationalLevel; grades: string[] }[] = [
  { level: "KG", grades: ["KG 1", "KG 2"] },
  {
    level: "Primary",
    grades: [
      "Primary 1",
      "Primary 2",
      "Primary 3",
      "Primary 4",
      "Primary 5",
      "Primary 6",
    ],
  },
  { level: "JHS", grades: ["JHS 1", "JHS 2", "JHS 3"] },
];

export const BASIC_SCHOOL_CLASSES: BasicSchoolClass[] =
  gradeDefinitions.flatMap(({ level, grades }) =>
    grades.flatMap((grade) =>
      streams.map((stream) => ({
        id: `${grade.toLowerCase().replace(/\s+/g, "-")}-${stream.toLowerCase()}`,
        name: `${grade} ${stream}`,
        level,
        grade,
        stream,
        capacity: level === "KG" ? 30 : 40,
      })),
    ),
  );

function guardian(
  id: string,
  fullName: string,
  relationship: string,
  phone: string,
  email: string,
  isPrimary = true,
): StudentGuardian {
  return {
    id,
    fullName,
    relationship,
    phone,
    email,
    address: "Akwapim Ridge, Eastern Region",
    occupation: "Public servant",
    isPrimary,
    isEmergencyContact: isPrimary,
  };
}

function document(
  id: string,
  name: string,
  category: DocumentCategory,
  status: StudentDocument["status"] = "Verified",
): StudentDocument {
  return { id, name, category, uploadedAt: "2026-09-04", status };
}

function createSeedStudent(input: {
  id: string;
  schoolId?: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string;
  surname: string;
  dateOfBirth: string;
  gender: Gender;
  classId?: string;
  status?: StudentStatus;
  guardianName: string;
  guardianPhone: string;
  admissionDate?: string;
  previousSchool?: string;
  notes?: string;
}): StudentRecord {
  const schoolId = input.schoolId ?? "akwapim-ridge";
  const selectedClass = BASIC_SCHOOL_CLASSES.find(
    (item) => item.id === (input.classId ?? "primary-5-a"),
  )!;
  const admissionDate = input.admissionDate ?? "2026-09-02";
  const currentClass =
    input.status === "pending_placement" ? undefined : selectedClass;
  const event: StudentHistoryEvent = {
    id: `${input.id}-admission`,
    type: "admission",
    title: "Admission recorded",
    detail: `Admitted to ${selectedClass.grade} for the 2026/27 academic year.`,
    date: admissionDate,
    actor: "Esi Boateng · School administrator",
  };

  return {
    id: input.id,
    schoolId,
    admissionNumber: input.admissionNumber,
    firstName: input.firstName,
    middleName: input.middleName ?? "",
    surname: input.surname,
    dateOfBirth: input.dateOfBirth,
    gender: input.gender,
    nationality: "Ghanaian",
    address: "Akwapim Ridge, Eastern Region",
    previousSchool: input.previousSchool ?? "",
    previousClass: "",
    admissionDate,
    admissionYear: CURRENT_ACADEMIC_YEAR,
    admissionTerm: CURRENT_ADMISSION_TERM,
    academicYear: CURRENT_ACADEMIC_YEAR,
    currentTerm: CURRENT_ADMISSION_TERM,
    level: selectedClass.level,
    classId: currentClass?.id ?? "",
    className: currentClass?.name ?? "Awaiting placement",
    status: input.status ?? "active",
    guardians: [
      guardian(
        `${input.id}-guardian-1`,
        input.guardianName,
        "Parent",
        input.guardianPhone,
        `${input.firstName.toLowerCase()}family@example.com`,
      ),
    ],
    documents: [
      document(
        `${input.id}-birth-cert`,
        "Birth certificate.pdf",
        "Birth certificate",
      ),
      document(
        `${input.id}-photo`,
        "Learner photograph.jpg",
        "Passport photograph",
      ),
    ],
    classHistory: currentClass
      ? [
          {
            id: `${input.id}-class-1`,
            classId: currentClass.id,
            className: currentClass.name,
            academicYear: CURRENT_ACADEMIC_YEAR,
            term: CURRENT_ADMISSION_TERM,
            startedAt: admissionDate,
            changeType: "admission",
          },
        ]
      : [],
    history: [event],
    ...(input.status === "transferred"
      ? {
          transferDestination: "Adom Ridge Academy",
          transferReason: "Family relocation",
        }
      : {}),
    ...(input.status === "withdrawn"
      ? {
          withdrawalDate: "2026-10-12",
          withdrawalReason: "Family relocation",
        }
      : {}),
    notes: input.notes ?? "",
  };
}

export const initialStudents: StudentRecord[] = [
  createSeedStudent({
    id: "student-001",
    admissionNumber: "AR/2026/0101",
    firstName: "Ama",
    middleName: "Serwaa",
    surname: "Mensah",
    dateOfBirth: "2014-03-12",
    gender: "Female",
    classId: "primary-6-a",
    guardianName: "Akosua Mensah",
    guardianPhone: "+233 24 555 0101",
    previousSchool: "Little Oaks Preparatory",
  }),
  createSeedStudent({
    id: "student-002",
    admissionNumber: "AR/2026/0102",
    firstName: "Kwame",
    surname: "Boateng",
    dateOfBirth: "2016-08-04",
    gender: "Male",
    classId: "primary-4-b",
    guardianName: "Yaw Boateng",
    guardianPhone: "+233 20 555 0102",
  }),
  createSeedStudent({
    id: "student-003",
    admissionNumber: "AR/2026/0103",
    firstName: "Abena",
    middleName: "Akos",
    surname: "Owusu",
    dateOfBirth: "2018-01-19",
    gender: "Female",
    classId: "primary-2-a",
    guardianName: "Mansa Owusu",
    guardianPhone: "+233 55 555 0103",
  }),
  createSeedStudent({
    id: "student-004",
    admissionNumber: "AR/2026/0104",
    firstName: "Kojo",
    surname: "Asante",
    dateOfBirth: "2019-06-11",
    gender: "Male",
    classId: "primary-1-b",
    guardianName: "Esi Asante",
    guardianPhone: "+233 27 555 0104",
  }),
  createSeedStudent({
    id: "student-005",
    admissionNumber: "AR/2026/0105",
    firstName: "Nana",
    surname: "Agyeman",
    dateOfBirth: "2013-04-25",
    gender: "Male",
    classId: "jhs-1-a",
    guardianName: "Adwoa Agyeman",
    guardianPhone: "+233 24 555 0105",
  }),
  createSeedStudent({
    id: "student-006",
    admissionNumber: "AR/2026/0106",
    firstName: "Efua",
    surname: "Darko",
    dateOfBirth: "2020-09-03",
    gender: "Female",
    classId: "kg-1-a",
    guardianName: "Kofi Darko",
    guardianPhone: "+233 50 555 0106",
  }),
  createSeedStudent({
    id: "student-007",
    admissionNumber: "AR/2026/0107",
    firstName: "Yaw",
    surname: "Ofori",
    dateOfBirth: "2015-11-17",
    gender: "Male",
    classId: "primary-5-a",
    guardianName: "Akua Ofori",
    guardianPhone: "+233 26 555 0107",
  }),
  createSeedStudent({
    id: "student-008",
    admissionNumber: "AR/2026/0108",
    firstName: "Akua",
    surname: "Frimpong",
    dateOfBirth: "2017-02-08",
    gender: "Female",
    classId: "primary-3-b",
    guardianName: "Kwaku Frimpong",
    guardianPhone: "+233 24 555 0108",
  }),
  createSeedStudent({
    id: "student-009",
    admissionNumber: "AR/2026/0109",
    firstName: "Kofi",
    surname: "Adjei",
    dateOfBirth: "2018-12-19",
    gender: "Male",
    classId: "primary-2-b",
    status: "pending_placement",
    guardianName: "Afia Adjei",
    guardianPhone: "+233 54 555 0109",
  }),
  createSeedStudent({
    id: "student-010",
    admissionNumber: "AR/2026/0110",
    firstName: "Esi",
    surname: "Nyarko",
    dateOfBirth: "2012-05-28",
    gender: "Female",
    classId: "jhs-2-a",
    status: "transferred",
    guardianName: "Yaw Nyarko",
    guardianPhone: "+233 24 555 0110",
  }),
  createSeedStudent({
    id: "student-011",
    admissionNumber: "AR/2026/0111",
    firstName: "Kwabena",
    surname: "Addo",
    dateOfBirth: "2016-10-14",
    gender: "Male",
    classId: "primary-4-a",
    status: "withdrawn",
    guardianName: "Ama Addo",
    guardianPhone: "+233 27 555 0111",
  }),
  createSeedStudent({
    id: "student-012",
    admissionNumber: "AR/2026/0112",
    firstName: "Adwoa",
    surname: "Sarpong",
    dateOfBirth: "2011-07-07",
    gender: "Female",
    classId: "jhs-3-a",
    status: "completed",
    guardianName: "Kwesi Sarpong",
    guardianPhone: "+233 20 555 0112",
  }),
  createSeedStudent({
    id: "student-013",
    schoolId: "cape-coast-horizon",
    admissionNumber: "CH/2026/0001",
    firstName: "Mabel",
    surname: "Quayson",
    dateOfBirth: "2015-02-20",
    gender: "Female",
    classId: "primary-5-b",
    guardianName: "Kweku Quayson",
    guardianPhone: "+233 24 555 0113",
  }),
];

function sampleApplicant(
  input: Partial<ApplicantInformation> & {
    firstName: string;
    surname: string;
    proposedClassId: string;
  },
  id: string,
): ApplicantInformation {
  return {
    firstName: input.firstName,
    middleName: input.middleName ?? "",
    surname: input.surname,
    dateOfBirth: input.dateOfBirth ?? "2017-02-14",
    gender: input.gender ?? "Female",
    nationality: input.nationality ?? "Ghanaian",
    address: input.address ?? "Akwapim Ridge, Eastern Region",
    previousSchool: input.previousSchool ?? "",
    previousClass: input.previousClass ?? "",
    proposedClassId: input.proposedClassId,
    academicYear: input.academicYear ?? CURRENT_ACADEMIC_YEAR,
    admissionTerm: input.admissionTerm ?? CURRENT_ADMISSION_TERM,
    guardians: input.guardians ?? [
      guardian(
        `${id}-guardian-1`,
        "Mansa Adomako",
        "Mother",
        "+233 24 555 0288",
        "mansa.adomako@example.com",
      ),
    ],
    documents: input.documents ?? [
      document(`${id}-birth`, "Birth certificate.pdf", "Birth certificate"),
      document(
        `${id}-report`,
        "Previous school report.pdf",
        "Previous school report",
        "Pending review",
      ),
    ],
  };
}

export const initialApplications: AdmissionApplication[] = [
  {
    id: "application-001",
    schoolId: "akwapim-ridge",
    reference: "APP/2026/0042",
    applicant: sampleApplicant(
      {
        firstName: "Nhyira",
        middleName: "Ama",
        surname: "Amoako",
        proposedClassId: "primary-3-a",
        previousSchool: "Bright Steps Academy",
        previousClass: "Primary 2",
      },
      "application-001",
    ),
    status: "submitted",
    administrativeNotes: [],
    createdAt: "2026-12-17",
    updatedAt: "2026-12-17",
  },
  {
    id: "application-002",
    schoolId: "akwapim-ridge",
    reference: "APP/2026/0041",
    applicant: sampleApplicant(
      {
        firstName: "Kweku",
        surname: "Baah",
        gender: "Male",
        proposedClassId: "kg-2-b",
        previousSchool: "Little Learners Centre",
      },
      "application-002",
    ),
    status: "under_review",
    administrativeNotes: ["Please verify the previous school report."],
    createdAt: "2026-12-15",
    updatedAt: "2026-12-18",
  },
  {
    id: "application-003",
    schoolId: "akwapim-ridge",
    reference: "APP/2026/0040",
    applicant: sampleApplicant(
      {
        firstName: "Akos",
        surname: "Tetteh",
        gender: "Male",
        proposedClassId: "primary-5-a",
        previousSchool: "Adom Ridge Academy",
      },
      "application-003",
    ),
    status: "waitlisted",
    administrativeNotes: ["Family prefers the A stream if a place opens."],
    createdAt: "2026-12-11",
    updatedAt: "2026-12-16",
  },
  {
    id: "application-004",
    schoolId: "akwapim-ridge",
    reference: "APP/2026/0039",
    applicant: sampleApplicant(
      {
        firstName: "Adom",
        surname: "Osei",
        gender: "Male",
        proposedClassId: "jhs-1-a",
      },
      "application-004",
    ),
    status: "draft",
    administrativeNotes: [],
    createdAt: "2026-12-10",
    updatedAt: "2026-12-10",
  },
];

export const initialAdmissionNumberSettings: AdmissionNumberSetting[] = [
  {
    schoolId: "akwapim-ridge",
    schoolCode: "AR",
    format: DEFAULT_ADMISSION_NUMBER_FORMAT,
  },
  {
    schoolId: "cape-coast-horizon",
    schoolCode: "CH",
    format: DEFAULT_ADMISSION_NUMBER_FORMAT,
  },
];

export function getStudentFullName(student: {
  firstName: string;
  middleName?: string;
  surname: string;
}) {
  return [student.firstName, student.middleName, student.surname]
    .filter(Boolean)
    .join(" ");
}

export function getClassById(classId: string) {
  return BASIC_SCHOOL_CLASSES.find((item) => item.id === classId);
}

export function getAcademicLevel(classId: string): EducationalLevel {
  return getClassById(classId)?.level ?? "Primary";
}

export function getNextClass(currentClassId: string) {
  const current = getClassById(currentClassId);
  if (!current) return undefined;
  const gradeIndex = gradeDefinitions
    .flatMap((definition) => definition.grades)
    .indexOf(current.grade);
  const allGrades = gradeDefinitions.flatMap((definition) => definition.grades);
  const nextGrade = allGrades[gradeIndex + 1];
  if (!nextGrade) return undefined;
  return getClassById(
    `${nextGrade.toLowerCase().replace(/\s+/g, "-")}-${current.stream.toLowerCase()}`,
  );
}

export function createAdmissionNumber(
  settings: AdmissionNumberSetting,
  year: string,
  usedNumbers: string[],
): string {
  const sequenceToken = /\{sequence:(0+)\}/;
  if (
    !sequenceToken.test(settings.format) ||
    !settings.format.includes("{year}")
  ) {
    throw new Error(
      "The number format must include {year} and {sequence:0000} placeholders.",
    );
  }

  const used = new Set(usedNumbers.map((value) => value.toLocaleLowerCase()));
  const sequenceWidth = settings.format.match(sequenceToken)?.[1]?.length ?? 4;
  const base = settings.format
    .replaceAll("{school}", settings.schoolCode.trim().toUpperCase())
    .replaceAll("{year}", year.replace("/", "-"));

  for (let sequence = 1; sequence <= 999999; sequence += 1) {
    const admissionNumber = base.replace(
      sequenceToken,
      String(sequence).padStart(sequenceWidth, "0"),
    );
    if (!used.has(admissionNumber.toLocaleLowerCase())) return admissionNumber;
  }

  throw new Error("Unable to find an unused admission number for this school.");
}

export function formatDate(date: string) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(`${date}T12:00:00`));
}

export function getApplicationClass(application: AdmissionApplication) {
  return (
    getClassById(application.applicant.proposedClassId)?.name ?? "Not selected"
  );
}
