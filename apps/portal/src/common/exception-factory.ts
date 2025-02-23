import { BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';

import { errCodes } from './err-code';

export type ValidationErrorDetail = {
  message: string;
  field: string;
  value?: any;
  constraints?: string[];
};

const buildErrorDetail = (
  errors: ValidationError[],
  details: ValidationErrorDetail[],
  propertyBasePath = '',
) => {
  errors.forEach((error) => {
    if (error.constraints) {
      const constraints = Object.values(error.constraints);
      details.push({
        message: constraints[0] || '验证错误',
        field: propertyBasePath + error.property,
        value: error.value,
        constraints: constraints,
      });
    } else {
      buildErrorDetail(
        // @ts-expect-error -- 历史遗留问题，暂时忽略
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
    message: 'Invalid data',
    details: details.length ? details : undefined,
  });
};
