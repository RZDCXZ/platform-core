import dayjs from "@repo/ts-utils/dayjs";
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from "class-validator";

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
          const regex = /^[a-zA-Z][a-zA-Z0-9_.-]{2,63}$/;
          return typeof value === "string" && regex.test(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match the regex /^[a-zA-Z][a-zA-Z0-9_.-]{2,14}$/`;
        },
      },
    });
  };
}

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
          } catch (ex) {
            return false;
          }
        },
      },
    });
  };
}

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
