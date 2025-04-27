import {
  DeviceLogBackupStatus,
  GetDeviceLogFromBackupRequest,
  ListDeviceLogBackupsRequest,
  ListDeviceLogsFromBackupRequest,
} from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取日志存档列表
 * @param req 日志存档列表请求参数
 * @returns [state, listDeviceLogBackups]
 */
export const useDeviceLogBackupList = (req: ListDeviceLogBackupsRequest = {}) => {
  const [state, listDeviceLogBackups] = useQuery(pal.listDeviceLogBackups, req);
  return [state, listDeviceLogBackups] as const;
};

/**
 * 获取获取备份日志下的日志存档列表
 * @param req 日志存档列表请求参数
 * @returns [state, listDeviceLogBackups]
 */
export const useDeviceLogsFromBackupList = (req: ListDeviceLogsFromBackupRequest) => {
  const [state, listDeviceLogBackups] = useQuery(pal.listDeviceLogsFromBackup, req);
  return [state, listDeviceLogBackups] as const;
};

/**
 * 获取日志存档中单个日志详情
 * @param id 日志ID
 * @returns [state, getDeviceLog]
 */
export const useDeviceLogFromBackup = (req: GetDeviceLogFromBackupRequest) => {
  const [state, getDeviceLog] = useQuery(pal.getDeviceLogFromBackup, req);
  return [state, getDeviceLog] as const;
};

/**
 * 获取日志存档详情
 * @param id 日志存档ID
 * @returns [state, getDeviceLogBackup]
 */
export const useDeviceLogBackup = (id: string) => {
  const [state, getDeviceLogBackup] = useQuery(pal.getDeviceLogBackup, { deviceLogBackupId: id });
  return [state, getDeviceLogBackup] as const;
};
/**
 * 状态
 */
export const deviceLogStatusUiList = [
  { value: DeviceLogBackupStatus.OPEN, text: '未存入' },
  { value: DeviceLogBackupStatus.CLOSE, text: '已存入' },
];
export const toDeviceLogStatusText = (status: DeviceLogBackupStatus) =>
  deviceLogStatusUiList.find((item) => item.value === status)?.text;
