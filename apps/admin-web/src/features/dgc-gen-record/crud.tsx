import { ListDgcGenRecordsRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * Api Error
 */
export const dgcGenApiErrorMap: { [key: string]: { [key: string]: string } } = {};

/**
 * 获取设备礼品卡生成记录
 * @param req 请求参数
 * @returns [state, listCampaigns]
 */
export const useDgcGenRecords = (req: ListDgcGenRecordsRequest = {}) => {
  const [data, listDgcGenRecords] = useQuery(pal.listDgcGenRecords, req);
  return [data, listDgcGenRecords] as const;
};
