import { GearCheckInType, ListGearCheckInRecordsRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取设备打卡记录列表
 * @param req 设备打卡列表请求参数
 * @returns [state, listGearCheckIns]
 */
export const useGearCheckInList = (req: ListGearCheckInRecordsRequest = {}) => {
  const [state, listGearCheckIns] = useQuery(pal.listGearCheckInRecords, req);
  return [state, listGearCheckIns] as const;
};

export const useGearCheckIn = (id: string) => {
  const [state, getGearCheckIn] = useQuery(pal.getGearCheckInRecord, { gearCheckInRecordId: id });
  return [state, getGearCheckIn] as const;
};

export const gearCheckInApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    gearId: '设备重复打卡',
    type: '设备重复打卡',
    checkInAt: '设备重复打卡',
  },
  GEAR_NOT_FOUND: {
    gearId: '设备不存在',
  },
  VIRTUAL_DEVICE_NOT_FOUND: {
    gearId: '设备未绑定',
  },
};

export const gearCheckInRecordTypeList = [
  { value: GearCheckInType.DAILY_FIRST_CHAT, text: '每日首次聊天' },
  { value: GearCheckInType.DAILY_CHAT_30_MIN, text: '每日聊天30分钟' },
];
export const toGearCheckInRecordTypeText = (type: GearCheckInType) =>
  gearCheckInRecordTypeList.find((item) => item.value === type)?.text;
