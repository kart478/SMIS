import {
  BASIC_SCHOOL_CLASSES,
  type StudentRecord,
} from "./student-management-model";
import { downloadTextFile } from "./student-management-ui";

export const IMPORT_HEADERS = [
  "Admission number",
  "First name",
  "Middle name",
  "Surname",
  "Date of birth",
  "Gender",
  "Class",
  "Academic year",
  "Admission term",
  "Nationality",
  "Residential address",
  "Previous school",
  "Previous class",
  "Guardian full name",
  "Guardian relationship",
  "Guardian phone",
  "Guardian email",
  "Guardian address",
] as const;

export interface RawImportRow {
  rowNumber: number;
  values: Record<string, string>;
}

function normalizeHeader(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function cellToText(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (
    typeof value === "object" &&
    "text" in value &&
    typeof value.text === "string"
  ) {
    return value.text.trim();
  }
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

function rowsToRecords(rows: string[][]): RawImportRow[] {
  const [headerRow, ...dataRows] = rows;
  if (!headerRow?.some((header) => header.trim())) {
    throw new Error("The selected file does not contain a header row.");
  }
  const headers = headerRow.map(normalizeHeader);
  return dataRows
    .map((row, index) => {
      const values: Record<string, string> = {};
      headers.forEach((header, columnIndex) => {
        if (header) values[header] = row[columnIndex]?.trim() ?? "";
      });
      return { rowNumber: index + 2, values };
    })
    .filter(({ values }) => Object.values(values).some(Boolean));
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export async function readStudentImportFile(file: File) {
  const extension = file.name.split(".").pop()?.toLocaleLowerCase();
  if (extension === "csv") {
    return rowsToRecords(parseCsv(await file.text()));
  }
  if (extension === "xlsx") {
    const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet)
      throw new Error("The workbook does not contain a worksheet.");
    const rows: string[][] = [];
    worksheet.eachRow((row) => {
      const values: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        values[columnNumber - 1] = cellToText(cell.value);
      });
      rows.push(values);
    });
    return rowsToRecords(rows);
  }
  throw new Error("Choose a CSV or Excel .xlsx file.");
}

function csvEscape(value: unknown) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function studentExportRows(students: StudentRecord[]) {
  return students.map((student) => {
    const primaryGuardian = student.guardians.find(
      (guardian) => guardian.isPrimary,
    );
    return [
      student.admissionNumber,
      student.firstName,
      student.middleName,
      student.surname,
      student.dateOfBirth,
      student.gender,
      student.className,
      student.academicYear,
      student.admissionTerm,
      student.nationality,
      student.address,
      student.previousSchool,
      student.previousClass,
      primaryGuardian?.fullName ?? "",
      primaryGuardian?.relationship ?? "",
      primaryGuardian?.phone ?? "",
      primaryGuardian?.email ?? "",
      primaryGuardian?.address ?? "",
      student.status,
    ];
  });
}

export function exportStudentsCsv(
  students: StudentRecord[],
  filename = "student-records.csv",
) {
  const headers = [...IMPORT_HEADERS, "Student status"];
  const rows = studentExportRows(students);
  downloadTextFile(
    filename,
    [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\r\n"),
    "text/csv;charset=utf-8",
  );
}

export async function exportStudentsXlsx(students: StudentRecord[]) {
  const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Students");
  worksheet.columns = [
    { header: IMPORT_HEADERS[0], key: "admissionNumber", width: 22 },
    { header: IMPORT_HEADERS[1], key: "firstName", width: 18 },
    { header: IMPORT_HEADERS[2], key: "middleName", width: 18 },
    { header: IMPORT_HEADERS[3], key: "surname", width: 18 },
    { header: IMPORT_HEADERS[4], key: "dateOfBirth", width: 16 },
    { header: IMPORT_HEADERS[5], key: "gender", width: 18 },
    { header: IMPORT_HEADERS[6], key: "className", width: 20 },
    { header: IMPORT_HEADERS[7], key: "academicYear", width: 16 },
    { header: IMPORT_HEADERS[8], key: "admissionTerm", width: 16 },
    { header: IMPORT_HEADERS[9], key: "nationality", width: 16 },
    { header: IMPORT_HEADERS[10], key: "address", width: 32 },
    { header: IMPORT_HEADERS[11], key: "previousSchool", width: 24 },
    { header: IMPORT_HEADERS[12], key: "previousClass", width: 18 },
    { header: IMPORT_HEADERS[13], key: "guardianName", width: 24 },
    { header: IMPORT_HEADERS[14], key: "guardianRelationship", width: 22 },
    { header: IMPORT_HEADERS[15], key: "guardianPhone", width: 20 },
    { header: IMPORT_HEADERS[16], key: "guardianEmail", width: 30 },
    { header: IMPORT_HEADERS[17], key: "guardianAddress", width: 32 },
    { header: "Student status", key: "status", width: 20 },
  ];
  worksheet.addRows(
    students.map((student) => {
      const guardian = student.guardians.find((item) => item.isPrimary);
      return {
        admissionNumber: student.admissionNumber,
        firstName: student.firstName,
        middleName: student.middleName,
        surname: student.surname,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        className: student.className,
        academicYear: student.academicYear,
        admissionTerm: student.admissionTerm,
        nationality: student.nationality,
        address: student.address,
        previousSchool: student.previousSchool,
        previousClass: student.previousClass,
        guardianName: guardian?.fullName ?? "",
        guardianRelationship: guardian?.relationship ?? "",
        guardianPhone: guardian?.phone ?? "",
        guardianEmail: guardian?.email ?? "",
        guardianAddress: guardian?.address ?? "",
        status: student.status,
      };
    }),
  );
  worksheet.getRow(1).font = { bold: true, color: { argb: "FF123B5D" } };
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  const bytes = await workbook.xlsx.writeBuffer();
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-records.xlsx";
  link.click();
  URL.revokeObjectURL(url);
}

export async function downloadImportTemplate(format: "csv" | "xlsx") {
  if (format === "csv") {
    downloadTextFile(
      "student-import-template.csv",
      IMPORT_HEADERS.map(csvEscape).join(","),
      "text/csv;charset=utf-8",
    );
    return;
  }
  const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Student import");
  worksheet.addRow([...IMPORT_HEADERS]);
  worksheet.getRow(1).font = { bold: true, color: { argb: "FF123B5D" } };
  worksheet.columns = IMPORT_HEADERS.map((header) => ({
    header,
    width: Math.min(Math.max(header.length + 3, 18), 30),
  }));
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  const bytes = await workbook.xlsx.writeBuffer();
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-import-template.xlsx";
  link.click();
  URL.revokeObjectURL(url);
}

export function getImportClassId(className: string) {
  const normalized = className.trim().toLocaleLowerCase();
  return BASIC_SCHOOL_CLASSES.find(
    (item) => item.name.toLocaleLowerCase() === normalized,
  )?.id;
}
