import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from "class-validator";

import { settings } from "src/config";
import { checkIdCard } from "src/lib/identity";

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
 * 验证是否是身份证号码
 */
export function IsIdentity(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: "isIdentity",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: {
        validate(value: any) {
          if (settings.identityVerify.fake) {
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
          } catch (e) {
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
