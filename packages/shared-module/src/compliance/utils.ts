import { ComplianceStatus, FieldCheckResult } from "./types";

/**
 * 内容合规检查工具函数
 */
export class ComplianceUtils {
  /**
   * 计算总体状态
   */
  static calculateOverallStatus(
    fieldResults: FieldCheckResult[]
  ): ComplianceStatus {
    if (fieldResults.length === 0) {
      return ComplianceStatus.PASS;
    }

    // 如果有任何字段被拒绝，则整体拒绝
    if (
      fieldResults.some(
        result => result.status === ComplianceStatus.REJECT
      )
    ) {
      return ComplianceStatus.REJECT;
    }

    // 如果有任何字段出错，则整体错误
    if (fieldResults.some(result => result.status === ComplianceStatus.ERROR)) {
      return ComplianceStatus.ERROR;
    }

    // 如果有任何字段待处理，则整体待处理
    if (
      fieldResults.some(
        result => result.status === ComplianceStatus.PENDING
      )
    ) {
      return ComplianceStatus.PENDING;
    }

    // 所有字段都通过
    return ComplianceStatus.PASS;
  }

  /**
   * 获取字段值（支持点号路径）
   */
  static getFieldValue(obj: any, fieldPath: string): any {
    return fieldPath.split(".").reduce((current, key) => current?.[key], obj);
  }

  /**
   * 判断字段值是否需要进行合规检查
   */
  static shouldCheckField(value: any): boolean {
    return value !== undefined &&
           value !== null &&
           value !== "" &&
           String(value).trim().length > 0;
  }

  /**
   * 创建错误的字段检查结果
   */
  static createErrorFieldResult(
    fieldName: string,
    error: any
  ): FieldCheckResult {
    return {
      fieldName,
      status: ComplianceStatus.ERROR,
      details: {
        error: error instanceof Error ? error.message : String(error),
      },
    };
  }

  /**
   * 验证检查结果的完整性
   */
  static validateCheckResult(result: FieldCheckResult): boolean {
    return !!(result.fieldName && result.status);
  }
}
