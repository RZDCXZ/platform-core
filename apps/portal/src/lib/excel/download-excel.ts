import * as XLSX from 'xlsx';

export async function downloadAndParseExcel(fileUrl: string) {
  // 下载文件
  const response = await fetch(fileUrl);
  if (!response.ok) {
    console.error('Failed to download the file: ' + fileUrl);
    return;
  }

  // 获取文件的 Buffer
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 读取 Excel 文件
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  // 假设我们只解析第一个工作表
  const sheetName = workbook.SheetNames[0];
  // @ts-expect-error -- 历史遗留问题，暂时忽略
  const worksheet = workbook.Sheets[sheetName];

  // 将工作表转换为JSON对象数组
  const data = XLSX.utils.sheet_to_json(worksheet);
  return data;
}
