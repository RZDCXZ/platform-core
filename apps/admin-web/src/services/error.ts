export interface ApiError {
  code?: ApiError.Code;
  details?: ApiError.Detail[];
  message: string;
}

export interface PassApiError {
  code?: string;
  keys?: string[];
  value?: any;
  message: { [key: string]: string } | string;
}

export declare namespace ApiError {
  enum Code {
    DUPLICATE = "DUPLICATE",
  }
  export interface Detail {
    message: string;
    field: string;
  }
}
