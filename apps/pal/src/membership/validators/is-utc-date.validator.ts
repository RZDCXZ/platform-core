import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from "class-validator";

/**
 * 检查字符串是否为 UTC 时区
 */
function isUtcString(time: string): boolean {
  return /Z$|[+-]00:?00$/.test(time);
}

/**
 * 验证器：检查日期字符串是否为有效的 UTC ISO 格式
 * 验证前端传入的 ISO 字符串格式，确保使用 UTC 时区且格式完整
 */
@ValidatorConstraint({ name: "isUTCDate", async: false })
export class IsUTCDateConstraint implements ValidatorConstraintInterface {
  validate(value: any): boolean {
    // 如果已经是 Date 对象（类型转换后），视为有效
    if (value instanceof Date) {
      return !isNaN(value.getTime());
    }

    // 如果是字符串（原始输入），验证是否为 UTC 时区的完整 ISO 格式
    if (typeof value === "string") {
      // 严格的 ISO 8601 格式正则：YYYY-MM-DDTHH:mm:ss.sssZ 或 YYYY-MM-DDTHH:mm:ssZ
      // 要求月、日、时、分、秒都是两位数
      const strictIsoPattern =
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
      if (!strictIsoPattern.test(value)) {
        return false;
      }

      // 检查是否为 UTC 时区
      if (!isUtcString(value)) {
        return false;
      }

      // 验证是否能转换为有效的 Date
      const date = new Date(value);
      return !isNaN(date.getTime());
    }

    return false;
  }

  defaultMessage(): string {
    return "日期必须是 UTC 时区的 ISO 格式（如：2024-01-01T00:00:00.000Z）";
  }
}

/**
 * 装饰器：验证日期是否为 UTC 时区格式
 */
export function IsUTCDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsUTCDateConstraint,
    });
  };
}
