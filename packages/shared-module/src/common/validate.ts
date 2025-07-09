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
