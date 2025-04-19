import type { DeviceSeries as BaseDeviceSeries } from '@haivivi/pms-sdk-ts-fetch';

import type { DeviceSeries } from './types';

/**
 * 转换 deviceSeries
 * @param deviceSeries - 后端 deviceSeries
 * @returns 前端 deviceSeries
 */
export function toDeviceSeries(deviceSeries: BaseDeviceSeries): DeviceSeries {
  return {
    seriesName: deviceSeries.seriesName,
    seriesNo: deviceSeries.seriesNo,
    bu: deviceSeries.bu,
    id: deviceSeries.id,
    createAt: deviceSeries.createAt,
    updateAt: deviceSeries.updateAt,
  };
}
