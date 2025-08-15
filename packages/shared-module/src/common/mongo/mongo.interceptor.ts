import {
  BadRequestException,
  CallHandler,
  ConflictException,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  NestInterceptor,
} from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";

import { errCodes } from "../err-codes";

export type ErrorCodes = Record<string, string>;

function isMongoError(error: any): boolean {
  return ["MongoError", "MongoServerError"].includes(error.name);
}

function isCastError(error: any): boolean {
  return error.name === "CastError";
}

@Injectable()
export class MongoErrorsInterceptor implements NestInterceptor {
  constructor(private errorCodes: ErrorCodes = errCodes) {}

  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((err) => {
        if (isMongoError(err)) {
          switch (err.code) {
            case 11000:
              return throwError(
                () =>
                  new ConflictException({
                    code: this.errorCodes?.DUPLICATE || errCodes.DUPLICATE,
                    message: err.message,
                    details: [
                      {
                        message: err.message,
                        field: lodash.isObject(err.keyPattern)
                          ? Object.keys(err.keyPattern).join(",")
                          : err.keyPattern,
                      },
                    ],
                  }),
              );
            default:
              return throwError(
                () => new InternalServerErrorException(err.message),
              );
          }
        }
        if (isCastError(err)) {
          return throwError(
            () =>
              new BadRequestException({
                code: this.errorCodes?.CASTERROR || errCodes.CASTERROR,
                message: err.message,
                details: [
                  {
                    message: err.message,
                    field: err.path,
                  },
                ],
              }),
          );
        }
        return throwError(() => err);
      }),
    );
  }
}
