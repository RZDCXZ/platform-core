import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { lodash } from "@repo/ts-utils/lodash";
import { Observable, map as rxjsMap, tap } from "rxjs";

import { LogRecordOptions, METADATA_KEY_DEVICE_LOG_TYPE } from "src/lib/log";

import { DeviceLogService } from "./device-log.service";
import { DeviceLogSource, DeviceLogType } from "./entities/device-log.entity";

@Injectable()
export class DeviceLogInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private readonly deviceLogService: DeviceLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const userId = lodash.get(request, "user.subject");
    const roles = lodash.get(request, "user.roles");
    const logRecordOptions = this.reflector.get<LogRecordOptions>(
      METADATA_KEY_DEVICE_LOG_TYPE,
      context.getHandler(),
    );

    return next.handle().pipe(
      rxjsMap((data) => data),
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const logCtx = response.locals.deviceLogContext || {};
        const responseStatusCode = response.statusCode;
        if (
          responseStatusCode >= 200 &&
          responseStatusCode < 300 &&
          logRecordOptions
        ) {
          let source: DeviceLogSource;
          if (
            [
              DeviceLogType.AIOT_INPUT_MESSAGE,
              DeviceLogType.AITO_INPUT_COMMAND,
              DeviceLogType.AITO_OUTPUT_COMMAND,
              DeviceLogType.AITO_OUTPUT_MESSAGE,
            ].includes(logRecordOptions.type)
          ) {
            source = DeviceLogSource.AIOT;
          } else if (roles.includes("biz:user")) {
            source = DeviceLogSource.USER;
          } else {
            source = DeviceLogSource.SYSTEM;
          }
          const { payload, ...rest } = logCtx;
          this.deviceLogService.create({
            type: logRecordOptions.type,
            source,
            userId,
            ...rest,
            payload:
              typeof payload === "string" ? payload : JSON.stringify(payload),
          });
        }
      }),
    );
  }
}
