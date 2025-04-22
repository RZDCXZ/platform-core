import { ListDeviceSeriesRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * 获取设备模型/系列列表
 * @param req 设备销售模型/系列列表请求参数
 * @returns [state, listDeviceSellers]
 */

export const useDeviceSeriesList = (req: ListDeviceSeriesRequest = {}) => {
  const [state, listDeviceSeries] = useQuery(pms.listDeviceSeries, req);
  return [state, listDeviceSeries] as const;
};

export const useDeviceSeries = (deviceSeriesId: string) => {
  const [state, getDeviceSeries] = useQuery(pms.getDeviceSeries, { searchCriteria: deviceSeriesId });
  return [state, getDeviceSeries] as const;
};
