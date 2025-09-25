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
    value: "VD_CHANGE_CHAT_TYPE",
    label: "切换聊天模式",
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
  {
    value: "UFT_OWNERSHIP_CHANED",
    label: "小塑像所有权变更",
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
  deviceLogSourceUiList.find(
    (item) => item.value.toLowerCase() === source?.toLowerCase(),
  )?.text || source;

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

export enum DeviceLogTypeEnum {
  VD_BINDING_CHANGED = "VD_BINDING_CHANGED",
  VD_UPDATED = "VD_UPDATED",
  VD_INVITATION = "VD_INVITATION",
  VD_CREATED = "VD_CREATED",
  VD_DELETED = "VD_DELETED",
  VD_REPORT_CREATED = "VD_REPORT_CREATED",
  VD_MIT_UPDATED = "VD_MIT_UPDATED",
  VD_JT_UPDATED = "VD_JT_UPDATED",
  VD_EPITHET_UPDATED = "VD_EPITHET_UPDATED",
  VD_ACHIEVEMENT_UPDATED = "VD_ACHIEVEMENT_UPDATED",
  VD_CHANGE_CHAT_TYPE = "VD_CHANGE_CHAT_TYPE",
  AIOT_INPUT_MESSAGE = "AIOT_INPUT_MESSAGE",
  AITO_OUTPUT_MESSAGE = "AITO_OUTPUT_MESSAGE",
  AITO_INPUT_COMMAND = "AITO_INPUT_COMMAND",
  AITO_OUTPUT_COMMAND = "AITO_OUTPUT_COMMAND",
  USER_POINT_ADDED = "USER_POINT_ADDED",
  USER_POINT_SUBTRACTED = "USER_POINT_SUBTRACTED",
  UFT_OWNERSHIP_CHANED = "UFT_OWNERSHIP_CHANED",
}

/**
 * 根据日志类别翻译日志的Topic
 * @param log 日志
 * @returns string
 */
export const toDeviceLogTopic = (log: DeviceLog) => {
  let topic = "";
  const payload = JSON.parse(log.payload || "{}");
  switch (log.type) {
    case DeviceLogTypeEnum.VD_BINDING_CHANGED:
      if (payload?.prevGearId && payload?.afterGearId) {
        topic = "换绑设备";
      } else if (payload?.prevGearId && !payload?.afterGearId) {
        topic = "解绑设备";
      } else if (!payload?.prevGearId && payload?.afterGearId) {
        topic = "绑定设备";
      } else {
        topic = "其他";
      }
      break;
    case DeviceLogTypeEnum.VD_UPDATED:
      topic = "修改了虚拟设备的参数";
      break;
    case DeviceLogTypeEnum.VD_INVITATION:
      if (payload?.type === "NEW") {
        topic = "邀请了家庭成员";
      } else if (payload?.type === "ACCEPT") {
        topic = "接受了家庭成员邀请";
      } else if (payload?.type === "CANCEL") {
        topic = "取消了家庭成员邀请";
      } else {
        topic = "其他";
      }
      break;
    case DeviceLogTypeEnum.UFT_OWNERSHIP_CHANED:
      if (payload?.type === "MINT") {
        topic = "铸造";
      } else if (payload?.type === "DESTROYED") {
        topic = "销毁";
      } else if (payload?.type === "TRANSFERRING") {
        topic = "开始转移";
      } else if (payload?.type === "TRANSFER_WITHDRAWN") {
        topic = "转移撤回";
      } else if (payload?.type === "TRANSFER_REJECT") {
        topic = "转移拒绝";
      } else if (payload?.type === "TRANSFERED") {
        topic = "已转移";
      } else {
        topic = "其他";
      }
      break;
    case DeviceLogTypeEnum.VD_CREATED:
      topic = "新建了虚拟设备";
      break;
    case DeviceLogTypeEnum.VD_DELETED:
      topic = "删除了虚拟设备";
      break;
    case DeviceLogTypeEnum.VD_MIT_UPDATED:
      topic = "更新了多元评分";
      break;
    case DeviceLogTypeEnum.VD_JT_UPDATED:
      topic = "更新了荣格评分";
      break;
    case DeviceLogTypeEnum.VD_EPITHET_UPDATED:
      topic = "更新了称号";
      break;
    case DeviceLogTypeEnum.VD_REPORT_CREATED:
      topic = "创建了一份报告";
      break;
    case DeviceLogTypeEnum.VD_ACHIEVEMENT_UPDATED:
      topic = "更新了成就进度";
      break;
    case DeviceLogTypeEnum.AIOT_INPUT_MESSAGE:
      topic = `输入消息：" ${payload.text} "`;
      break;
    case DeviceLogTypeEnum.AITO_OUTPUT_MESSAGE:
      topic = `输出消息：" ${payload.text} "`;
      break;
    case DeviceLogTypeEnum.AITO_INPUT_COMMAND:
      topic = `输入指令：" ${payload.text} "`;
      break;
    case DeviceLogTypeEnum.AITO_OUTPUT_COMMAND:
      topic = `输出指令：" ${payload.text} "`;
      break;
    case DeviceLogTypeEnum.USER_POINT_ADDED:
      if (payload?.type && payload?.type === "USER_CHECK_IN") {
        topic = "用户打卡";
      } else if (payload?.type && payload?.type === "GEAR_CHECK_IN") {
        topic = "设备打卡";
      } else if (payload?.type && payload?.type === "ADJUST") {
        topic = "管理员调整";
      } else {
        topic = "其他";
      }
      break;
    case DeviceLogTypeEnum.USER_POINT_SUBTRACTED:
      if (payload?.type && payload?.type === "USER_CHECK_IN") {
        topic = "用户打卡";
      } else if (payload?.type && payload?.type === "GEAR_CHECK_IN") {
        topic = "设备打卡";
      } else if (payload?.type && payload?.type === "ADJUST") {
        topic = "管理员调整";
      } else {
        topic = "其他";
      }
      break;
    default:
      break;
  }
  return topic;
};
