import type { DeviceLog, DeviceLogType, DeviceLogSource } from "./type";

/**
 * 日志类别
 */
export const deviceLogTypeUiList = [
  {
    value: "VD_BINDING_CHANGED",
    label: "物理设备绑定",
  },
  {
    value: "VD_UPDATED",
    label: "修改虚拟设备",
  },
  {
    value: "VD_INVITATION",
    label: "邀请",
  },
  {
    value: "VD_CREATED",
    label: "新建虚拟设备",
  },
  {
    value: "VD_DELETED",
    label: "删除虚拟设备",
  },
  {
    value: "VD_REPORT_CREATED",
    label: "报告生成",
  },
  {
    value: "VD_MIT_UPDATED",
    label: "多元评分",
  },
  {
    value: "VD_JT_UPDATED",
    label: "荣格评分",
  },
  {
    value: "VD_ACHIEVEMENT_UPDATED",
    label: "成就更新",
  },
  {
    value: "AIOT_INPUT_MESSAGE",
    label: "输入消息",
  },
  {
    value: "AITO_OUTPUT_MESSAGE",
    label: "输出消息",
  },
  {
    value: "AITO_INPUT_COMMAND",
    label: "输入指令",
  },
  {
    value: "AITO_OUTPUT_COMMAND",
    label: "输出指令",
  },
  {
    value: "USER_POINT_ADDED",
    label: "积分增加",
  },
  {
    value: "USER_POINT_SUBTRACTED",
    label: "积分减少",
  },
];

/**
 * 日志来源
 */
export const deviceLogSourceUiList = [
  {
    value: "AIOT",
    text: "AIOT",
  },
  {
    value: "system",
    text: "系统",
  },
  {
    value: "User",
    text: "用户",
  },
];

/**
 * 日志敏感度
 */
export enum DeviceLogModeration {
  YES = "yes",
  NO = "no",
  NOT_EXIST = "not_exist",
}

export const deviceLogModerationUiList = [
  {
    value: DeviceLogModeration.YES,
    text: "是",
  },
  {
    value: DeviceLogModeration.NO,
    text: "否",
  },
  {
    value: DeviceLogModeration.NOT_EXIST,
    text: "未检测",
  },
];

/**
 * 转换日志类型为显示文本
 */
export const toDeviceLogTypeText = (type: DeviceLogType) =>
  deviceLogTypeUiList.find((item) => item.value === type)?.label;

/**
 * 转换日志来源为显示文本
 */
export const toDeviceLogSourceText = (source: DeviceLogSource) =>
  deviceLogSourceUiList.find((item) => item.value === source)?.text;

/**
 * 获取日志的敏感度状态
 */
export const toDeviceLogsModeration = (log: DeviceLog) => {
  if (!log.moderation) {
    return DeviceLogModeration.NOT_EXIST;
  }

  if (log.moderation.flagged) {
    return DeviceLogModeration.YES;
  }

  return DeviceLogModeration.NO;
};

/**
 * 转换日志敏感度为显示文本
 */
export const toDeviceLogsModerationText = (log: DeviceLog) => {
  const moderation = toDeviceLogsModeration(log);
  return deviceLogModerationUiList.find((item) => item.value === moderation)
    ?.text;
};
