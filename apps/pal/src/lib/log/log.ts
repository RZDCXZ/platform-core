import { SetMetadata } from "@nestjs/common";
import { Response } from "express";

import { DeviceLogType } from "src/device-log";

/**
 * 日志类型在metadata中的key
 */
export const METADATA_KEY_DEVICE_LOG_TYPE = "deviceLogType";

export type LogRecordOptions = {
  type: DeviceLogType;
};

/**
 * 记录日志类型的装饰器
 */
export const LogRecord = (options: LogRecordOptions) =>
  SetMetadata(METADATA_KEY_DEVICE_LOG_TYPE, options);

export function setDeviceLogContext(
  res: Response,
  context: Record<string, any>,
) {
  const cleanedContext = { ...context };
  const cleanKeys: string[] = [
    "userIds",
    "virtualDeviceIds",
    "gearIds",
    "characterIds",
    "chatTopicIds",
    "achievementIds",
    "achievementTypeIds",
    "achievementProgressIds",
    "userFigurineTokenIds",
  ];
  for (const key of cleanKeys) {
    const value = context[key];

    if (Array.isArray(value)) {
      cleanedContext[key] = Array.from(new Set(value.filter(Boolean)));
    }
  }

  res.locals.deviceLogContext = {
    ...(res.locals.deviceLogContext || {}),
    ...cleanedContext,
  };
}
