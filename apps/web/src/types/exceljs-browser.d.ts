declare module "exceljs/dist/exceljs.min.js" {
  import type { Workbook as ExcelWorkbook } from "exceljs";

  const ExcelJS: {
    Workbook: typeof ExcelWorkbook;
  };

  export default ExcelJS;
}
