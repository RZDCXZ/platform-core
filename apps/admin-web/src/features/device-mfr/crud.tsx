import { ListDeviceMfrsRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * 获取设备生产商列表
 * @param req 设备生产商列表请求参数
 * @returns [state, listDeviceMfrs]
 */
export const useDeviceMfrList = (req: ListDeviceMfrsRequest = {}) => {
  const [state, listDeviceMfrs] = useQuery(pms.listDeviceMfrs, req);
  return [state, listDeviceMfrs] as const;
};

export const useDeviceMfr = (id: string) => {
  const [state, getDeviceMfr] = useQuery(pms.getDeviceMfr, { searchCriteria: id });
  return [state, getDeviceMfr] as const;
};
