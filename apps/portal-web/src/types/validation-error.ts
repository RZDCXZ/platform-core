export interface ValidationErrorDetail {
  message: string;
  field: string;
}

export class ValidationError extends Error {
  public code: string;
  public details: ValidationErrorDetail[];

  constructor(message: string, code: string, details: ValidationErrorDetail[]) {
    super(message);
    this.name = "ValidationError";
    this.code = code;
    this.details = details;
  }
}
