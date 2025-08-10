import dayjs from "@repo/ts-utils/dayjs";
import { checkIdCard } from "@repo/ts-utils/identity";
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from "class-validator";

export function isUserName(value: any): boolean {
  const regex = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,63}$/;
  return typeof value === "string" && regex.test(value);
}

/**
 * 验证 username 格式
 * @param validationOptions
 * @returns
 */
export function IsUsername(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isUsername",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          return value ? isUserName(value) : true;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match the regex /^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,63}$/`;
        },
      },
    });
  };
}

/**
 * 验证非原始类型数组
 * @param validationOptions
 * @returns
 */
export function IsNonPrimitiveArray(validationOptions?: ValidationOptions) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: "IsNonPrimitiveArray",
      target: object.constructor,
      propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        validate(value: any) {
          return (
            Array.isArray(value) &&
            value.reduce(
              (a, b) => a && typeof b === "object" && !Array.isArray(b),
              true,
            )
          );
        },
      },
    });
  };
}

/**
 * 验证时区是否合法
 * @param validationOptions
 * @returns
 */
export function IsValidTimezone(validationOptions?: ValidationOptions) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: "IsValidTimezone",
      target: object.constructor,
      propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (!Intl || !Intl.DateTimeFormat().resolvedOptions().timeZone) {
            throw new Error("Time zones are not available in this environment");
          }

          try {
            Intl.DateTimeFormat(undefined, { timeZone: value });
            return true;
          } catch (_err) {
            return false;
          }
        },
      },
    });
  };
}

/**
 * 验证日期
 * @param validationOptions
 * @returns
 */
export function IsValidDateString(
  format: string,
  validationOptions?: ValidationOptions,
) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: "IsValidDateString",
      target: object.constructor,
      propertyName,
      constraints: [format],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== "string") {
            return false;
          }
          const [format] = args.constraints;
          return dayjs(value, format, true).isValid();
        },
      },
    });
  };
}

/**
 * 验证 UFT 状态
 * @param validationOptions
 * @returns
 */
export function IsValidUftStateString(validationOptions?: ValidationOptions) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: "IsValidUftStateString",
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (typeof value !== "string") return false;
          // 匹配 3 个整数，用点分隔，例如 0.0.10
          const parts = value.split(".");
          if (parts.length !== 3) return false;
          return parts.every((part) =>
            // 验证是否为非负整数字符串
            /^\d+$/.test(part),
          );
        },
        defaultMessage(): string {
          return `${propertyName} must be a string in the format "x.y.z" where x, y, z are integers`;
        },
      },
    });
  };
}

export function isNs(value: any): boolean {
  const regex = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,30}$/;
  return typeof value === "string" && regex.test(value);
}

/**
 * 验证 ns 格式
 * @param validationOptions
 * @returns
 */
export function IsNs(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isNs",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          return isNs(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match the regex /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,30}$/`;
        },
      },
    });
  };
}

/**
 * 验证是否是正确的中国大陆姓名
 */
export function IsRealName(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isRealName",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          const regex = /^[\u4E00-\u9FFF·]{2,60}$/;
          return value ? regex.test(value) : true;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} is not a valid real name`;
        },
      },
    });
  };
}

/**
 * 验证 RegExp 格式
 * @param validationOptions
 * @returns
 */
export function IsRegExp(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isRegExp",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          try {
            new RegExp(value);
            return true;
          } catch (_err) {
            return false;
          }
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match regex format`;
        },
      },
    });
  };
}

export function IsAfterDate(
  compareFieldOrNow?: string | null,
  validationOptions?: ValidationOptions,
) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: "IsAfterDate",
      target: object.constructor,
      propertyName,
      constraints: [compareFieldOrNow],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value) return true; // Let @IsOptional handle empty values
          const [compareFieldOrNow] = args.constraints;
          const dateValue = value instanceof Date ? value : new Date(value);

          if (isNaN(dateValue.getTime())) return false;

          if (!compareFieldOrNow) {
            // Validate against current time
            return dateValue > new Date();
          } else {
            // Validate against another field
            const relatedValue = (args.object as any)[compareFieldOrNow];
            if (!relatedValue) return true; // Skip if related field is empty
            const relatedDate =
              relatedValue instanceof Date
                ? relatedValue
                : new Date(relatedValue);
            if (isNaN(relatedDate.getTime())) return false;
            return dateValue > relatedDate;
          }
        },
        defaultMessage(args: ValidationArguments) {
          const [compareFieldOrNow] = args.constraints;
          if (!compareFieldOrNow) {
            return `${args.property} must be after the current time`;
          } else {
            return `${args.property} must be after ${compareFieldOrNow}`;
          }
        },
      },
    });
  };
}

/**
 * 验证是否是身份证号码
 */
export function IsIdentity(
  ignore = false,
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isIdentity",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          if (ignore) {
            return true;
          }
          return value ? checkIdCard(value) : true;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} is not a valid identity number`;
        },
      },
    });
  };
}
