import { BadRequestException } from "@nestjs/common";
import { ValidationError } from "class-validator";

import { errCodes } from "./err-codes";

export interface ValidationErrorDetail {
  message: string;
  field: string;
  value?: any;
  constraints?: string[];
}

const buildErrorDetail = (
  errors: ValidationError[],
  details: ValidationErrorDetail[],
  propertyBasePath = "",
): void => {
  errors.forEach((error) => {
    if (error.constraints) {
      const constraints = Object.values(error.constraints);
      details.push({
        message: constraints[0]!,
        field: propertyBasePath + error.property,
        value: error.value,
        constraints: constraints,
      });
    }

    if (error.children?.length) {
      buildErrorDetail(
        error.children,
        details,
        `${propertyBasePath}${error.property}.`,
      );
    }
  });
};

export const exceptionFactory = (errors: ValidationError[]) => {
  const details = [];
  buildErrorDetail(errors, details);
  return new BadRequestException({
    status: 400,
    code: errCodes.VALIDATE_FAILED,
    message: "Invalid data",
    details: details.length ? details : undefined,
  });
};
