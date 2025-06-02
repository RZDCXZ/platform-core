import { SetMetadata } from "@nestjs/common";

import { DeviceLogType } from "src/device-log";

/**
 * 日志类型在metadata中的key
 */
export const METADATA_KEY_DEVICE_LOG_TYPE = "deviceLogType";

export enum LogRecordAction {
  BIND = "BIND",
  UNBIND = "UNBIND",
  INVITE = "INVITE",
  ACCEPT = "ACCEPT",
  REJECT = "REJECT",
  CANCEL = "CANCEL",
  USER_CHECK_IN = "USER_CHECK_IN",
  GEAR_CHECK_IN = "GEAR_CHECK_IN",
  ADJUST = "ADJUST",
  UFT_MINT = "UFT_MINT",
  UFT_DESTROYED = "UFT_DESTROYED",
  UFT_TRANSFERRING = "UFT_TRANSFERRING",
  UFT_TRANSFER_WITHDRAWN = "UFT_TRANSFER_WITHDRAWN",
  UFT_TRANSFER_REJECT = "UFT_TRANSFER_REJECT",
  UFT_TRANSFERED = "UFT_TRANSFERED",
}

export type LogRecordOptions = {
  type: DeviceLogType;
  action?: LogRecordAction;
};

/**
 * 记录日志类型的装饰器
 */
export const LogRecord = (options: LogRecordOptions) =>
  SetMetadata(METADATA_KEY_DEVICE_LOG_TYPE, options);
