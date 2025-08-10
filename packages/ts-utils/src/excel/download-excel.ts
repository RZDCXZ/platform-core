import * as XLSX from "xlsx";

export async function downloadAndParseExcel(fileUrl: string) {
  // 下载文件
  const response = await fetch(fileUrl);
  if (!response.ok) {
    throw new Error(`Failed to download the file: ${fileUrl}`);
  }

  // 获取文件的 Buffer
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 读取 Excel 文件
  const workbook = XLSX.read(buffer, { type: "buffer" });

  // 假设我们只解析第一个工作表
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('No worksheets found in the Excel file');
  }
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Worksheet "${sheetName}" not found in the Excel file`);
  }

  // 将工作表转换为JSON对象数组
  const data = XLSX.utils.sheet_to_json(worksheet);
  return data;
}
