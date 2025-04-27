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
