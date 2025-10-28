import dayjs from "@/dayjs-config";
import { materialTypeNameToCode } from "@/features/material/dto";

/**
 * 规则：8位数字 或 8位数字+1位大写字母
 */
const MATERIAL_CODE_REGEX = /^(\d{8}|\d{8}[A-Z])$/;

/**
 * 校验物料号格式
 * 规则：
 * 1. 8位数字 或 8位数字+1位大写字母
 * 2. 前4位必须是分类代码
 */
export function validateMaterialCode(
  code: string,
  typeCode: string,
): { valid: boolean; error?: string } {
  // 格式检查：8位数字 或 8位数字+1位大写字母
  if (!MATERIAL_CODE_REGEX.test(code)) {
    return { valid: false, error: "物料号格式错误，为8位数字（+1位英文）" };
  }

  // 前4位必须是分类代码
  const codePrefix = code.substring(0, 4);
  if (codePrefix !== typeCode) {
    return { valid: false, error: "物料号的命名规则与分类不符" };
  }

  return { valid: true };
}

/**
 * 将Excel日期序列号转换为日期字符串
 * Excel日期从1899年12月30日开始计算
 */
function excelSerialToDate(serial: number): string {
  // Excel的纪元是1899年12月30日
  const excelEpoch = dayjs("1899-12-30");
  const date = excelEpoch.add(serial, "day");
  return date.format("YYYY/M/D");
}

/**
 * 校验日期格式（固定斜线格式：2025/7/12）
 * 支持字符串格式或Excel序列号
 */
export function validateDateFormat(dateValue: string | number): {
  valid: boolean;
  error?: string;
} {
  let dateStr: string;

  // 如果是数字，说明是Excel日期序列号，需要转换
  if (typeof dateValue === "number") {
    dateStr = excelSerialToDate(dateValue);
  } else {
    dateStr = dateValue;
  }

  // 使用 dayjs 的严格模式验证日期
  // customParseFormat 插件会确保：
  // 1. 格式必须完全匹配 YYYY/M/D
  // 2. 日期必须有效（自动处理闰年、每月天数等）
  // 3. 拒绝无效日期如 2024/1/60、2024/2/30 等
  const date = dayjs(dateStr, "YYYY/M/D", true);

  if (!date.isValid()) {
    return { valid: false, error: "格式错误，请输入日期" };
  }

  return { valid: true };
}

/**
 * 校验 Excel 文件内容（包括表头和数据）
 * 返回错误信息，如果没有错误返回 null
 */
export function validateExcelFile(data: string[][]): string | null {
  // 1. 检查是否为空
  if (data.length === 0) {
    return "表格为空，请检查后重新上传。";
  }

  // 2. 表头校验
  const headers = data[0];
  const requiredHeaders = ["物料名称", "物料号", "分类", "周次日期"];
  const missingHeaders = requiredHeaders.filter(
    (required) => !headers.includes(required),
  );

  if (missingHeaders.length > 0) {
    return `缺少"${missingHeaders.join('"、"')}"列，请检查表格后重新上传`;
  }

  // 3. 数据行校验
  const nameIndex = headers.indexOf("物料名称");
  const codeIndex = headers.indexOf("物料号");
  const typeIndex = headers.indexOf("分类");
  const weekIndex = headers.indexOf("周次日期");

  // 从第2行开始校验（跳过表头）
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rowNum = i + 1;

    // 跳过空行
    if (!row || row.every((cell) => !cell)) continue;

    // 1. 物料名称非空
    const name = row[nameIndex]?.toString().trim();
    if (!name) {
      return `第${rowNum}行：物料名称不能为空`;
    }

    // 2. 分类校验
    const typeName = row[typeIndex]?.toString().trim();
    if (!typeName) {
      return `第${rowNum}行：分类不能为空`;
    }
    const typeCode = materialTypeNameToCode.get(typeName);
    if (!typeCode) {
      return `第${rowNum}行：分类不存在`;
    }

    // 3. 物料号校验
    const code = row[codeIndex]?.toString().trim();
    if (!code) {
      return `第${rowNum}行：物料号不能为空`;
    }
    const codeValidation = validateMaterialCode(code, typeCode);
    if (!codeValidation.valid) {
      return `第${rowNum}行：${codeValidation.error}`;
    }

    // 4. 周次日期校验（可选）
    const weekDate = row[weekIndex];
    if (weekDate !== undefined && weekDate !== null && weekDate !== "") {
      const dateValidation = validateDateFormat(weekDate);
      if (!dateValidation.valid) {
        return `第${rowNum}行：${dateValidation.error}`;
      }
    }
  }

  return null; // 无错误
}
