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
