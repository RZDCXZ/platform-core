import { ListUserCheckInRecordsRequest, UserCheckInRecordType } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取用户打卡记录列表
 * @param req 用户打卡列表请求参数
 * @returns [state, listUserCheckIns]
 */
export const useUserCheckInList = (req: ListUserCheckInRecordsRequest = {}) => {
  const [state, listUserCheckIns] = useQuery(pal.listUserCheckInRecords, req);
  return [state, listUserCheckIns] as const;
};

export const useUserCheckIn = (id: string) => {
  const [state, getUserCheckIn] = useQuery(pal.getUserCheckInRecord, { userCheckInRecordId: id });
  return [state, getUserCheckIn] as const;
};

export const userCheckInApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    userId: "用户重复打卡",
    type: "用户重复打卡",
    checkInAt: "用户重复打卡",
  },
};

export const userCheckInRecordTypeList = [{ value: UserCheckInRecordType.DAILY_APP_CHECK_IN, text: "每日APP打卡" }];
export const toUserCheckInRecordTypeText = (type: UserCheckInRecordType) =>
  userCheckInRecordTypeList.find((item) => item.value === type)?.text;
