import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
  ListDeviceLogsByTimelineRequest,
  ListDeviceLogsRequest,
} from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取设备日志列表
 * @param req 设备日志列表请求参数
 * @returns [state, listDeviceLogs]
 */
export const useDeviceLogList = (req: ListDeviceLogsRequest = {}) => {
  const [state, listDeviceLogs] = useQuery(pal.listDeviceLogs, req);
  return [state, listDeviceLogs] as const;
};

/**
 * 获取设备日志时间线列表
 * @param req 设备日志时间线列表请求参数
 * @returns [state, listDeviceLogs]
 */
export const useDeviceLogTimeLineList = (req: ListDeviceLogsByTimelineRequest = {}, onFailure?: (err: any) => void) => {
  const [state, listDeviceLogs] = useQuery(pal.listDeviceLogsByTimeline, req, { onFailure });
  return [state, listDeviceLogs] as const;
};

/**
 * 获取设备日志详情
 * @param id 设备日志ID
 * @returns [state, listDeviceMfrs]
 */
export const useDeviceLog = (id: string) => {
  const [state, getDeviceLog] = useQuery(pal.getDeviceLog, { deviceLogId: id });
  return [state, getDeviceLog] as const;
};

/**
 * 日志类别
 */
export const deviceLogTypeUiList = [
  { value: DeviceLogType.VD_BINDING_CHANGED, text: '物理设备绑定' },
  { value: DeviceLogType.VD_UPDATED, text: '修改虚拟设备' },
  { value: DeviceLogType.VD_INVITATION, text: '邀请' },
  { value: DeviceLogType.VD_CREATED, text: '新建虚拟设备' },
  { value: DeviceLogType.VD_DELETED, text: '删除虚拟设备' },
  { value: DeviceLogType.VD_REPORT_CREATED, text: '报告生成' },
  { value: DeviceLogType.VD_MIT_UPDATED, text: '多元评分' },
  { value: DeviceLogType.VD_JT_UPDATED, text: '荣格评分' },
  { value: DeviceLogType.VD_ACHIEVEMENT_UPDATED, text: '成就更新' },
  { value: DeviceLogType.AIOT_INPUT_MESSAGE, text: '输入消息' },
  { value: DeviceLogType.AITO_OUTPUT_MESSAGE, text: '输出消息' },
  { value: DeviceLogType.AITO_INPUT_COMMAND, text: '输入指令' },
  { value: DeviceLogType.AITO_OUTPUT_COMMAND, text: '输出指令' },
  { value: DeviceLogType.USER_POINT_ADDED, text: '积分增加' },
  { value: DeviceLogType.USER_POINT_SUBTRACTED, text: '积分减少' },
  { value: DeviceLogType.UFT_OWNERSHIP_CHANED, text: '小塑像所有权变更' },
  { value: DeviceLogType.VD_EPITHET_UPDATED, text: '称号' },
];
export const toDeviceLogTypeText = (type: DeviceLogType) =>
  deviceLogTypeUiList.find((item) => item.value === type)?.text;

/**
 * 日志来源
 */
export const deviceLogSourceUiList = [
  { value: DeviceLogSource.AIOT, text: 'AIOT' },
  { value: DeviceLogSource.SYSTEM, text: '系统' },
  { value: DeviceLogSource.USER, text: '用户' },
];
export const toDeviceLogSourceText = (source: DeviceLogSource) =>
  deviceLogSourceUiList.find((item) => item.value === source)?.text;

export enum DeviceLogModeration {
  YES = 'yes',
  NO = 'no',
  NOT_EXIST = 'not_exist',
}

export const deviceLogModerationUiList = [
  { value: DeviceLogModeration.YES, text: '是' },
  { value: DeviceLogModeration.NO, text: '否' },
  { value: DeviceLogModeration.NOT_EXIST, text: '未检测' },
];

export const toDeviceLogsModeration = (log: DeviceLog) => {
  if (!log.moderation) {
    return DeviceLogModeration.NOT_EXIST;
  }

  if (log.moderation.flagged) {
    return DeviceLogModeration.YES;
  }

  return DeviceLogModeration.NO;
};

export const toDeviceLogsModerationText = (log: DeviceLog) => {
  const moderation = toDeviceLogsModeration(log);

  return deviceLogModerationUiList.find((item) => item.value === moderation)?.text;
};

/**
 * 根据日志类别翻译日志的Topic
 * @param log 日志
 * @returns string
 */
export const toDeviceLogTopic = (log: DeviceLog) => {
  let topic = '';
  const payload = JSON.parse(log.payload || '{}');
  switch (log.type) {
    case DeviceLogType.VD_BINDING_CHANGED:
      if (payload?.prevGearId && payload?.afterGearId) {
        topic = '换绑设备';
      } else if (payload?.prevGearId && !payload?.afterGearId) {
        topic = '解绑设备';
      } else if (!payload?.prevGearId && payload?.afterGearId) {
        topic = '绑定设备';
      } else {
        topic = '其他';
      }
      break;
    case DeviceLogType.VD_UPDATED:
      topic = '修改了虚拟设备的参数';
      break;
    case DeviceLogType.VD_INVITATION:
      if (payload?.type === 'NEW') {
        topic = '邀请了家庭成员';
      } else if (payload?.type === 'ACCEPT') {
        topic = '接受了家庭成员邀请';
      } else if (payload?.type === 'CANCEL') {
        topic = '取消了家庭成员邀请';
      } else {
        topic = '其他';
      }
      break;
    case DeviceLogType.UFT_OWNERSHIP_CHANED:
      if (payload?.type === 'MINT') {
        topic = '铸造';
      } else if (payload?.type === 'DESTROYED') {
        topic = '销毁';
      } else if (payload?.type === 'TRANSFERRING') {
        topic = '开始转移';
      } else if (payload?.type === 'TRANSFER_WITHDRAWN') {
        topic = '转移撤回';
      } else if (payload?.type === 'TRANSFER_REJECT') {
        topic = '转移拒绝';
      } else if (payload?.type === 'TRANSFERED') {
        topic = '已转移';
      } else {
        topic = '其他';
      }
      break;
    case DeviceLogType.VD_CREATED:
      topic = '新建了虚拟设备';
      break;
    case DeviceLogType.VD_DELETED:
      topic = '删除了虚拟设备';
      break;
    case DeviceLogType.VD_MIT_UPDATED:
      topic = '更新了多元评分';
      break;
    case DeviceLogType.VD_JT_UPDATED:
      topic = '更新了荣格评分';
      break;
    case DeviceLogType.VD_EPITHET_UPDATED:
      topic = '更新了称号';
      break;
    case DeviceLogType.VD_REPORT_CREATED:
      topic = '创建了一份报告';
      break;
    case DeviceLogType.VD_ACHIEVEMENT_UPDATED:
      topic = '更新了成就进度';
      break;
    case DeviceLogType.AIOT_INPUT_MESSAGE:
      topic = `输入消息：" ${payload.text} "`;
      break;
    case DeviceLogType.AITO_OUTPUT_MESSAGE:
      topic = `输出消息：" ${payload.text} "`;
      break;
    case DeviceLogType.AITO_INPUT_COMMAND:
      topic = `输入指令：" ${payload.text} "`;
      break;
    case DeviceLogType.AITO_OUTPUT_COMMAND:
      topic = `输出指令：" ${payload.text} "`;
      break;
    case DeviceLogType.USER_POINT_ADDED:
      if (payload?.type && payload?.type === 'USER_CHECK_IN') {
        topic = '用户打卡';
      } else if (payload?.type && payload?.type === 'GEAR_CHECK_IN') {
        topic = '设备打卡';
      } else if (payload?.type && payload?.type === 'ADJUST') {
        topic = '管理员调整';
      } else {
        topic = '其他';
      }
      break;
    case DeviceLogType.USER_POINT_SUBTRACTED:
      if (payload?.type && payload?.type === 'USER_CHECK_IN') {
        topic = '用户打卡';
      } else if (payload?.type && payload?.type === 'GEAR_CHECK_IN') {
        topic = '设备打卡';
      } else if (payload?.type && payload?.type === 'ADJUST') {
        topic = '管理员调整';
      } else {
        topic = '其他';
      }
      break;
    default:
      break;
  }
  return topic;
};
