import { ListVirtualDevicesRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取虚拟设备列表
 * @param req 虚拟设备列表请求参数
 * @returns
 */
export const useVirtualDevicesList = (req: ListVirtualDevicesRequest = {}) => {
  const [state, listVirtualDevices] = useQuery(pal.listVirtualDevices, req);
  return [state, listVirtualDevices] as const;
};

/**
 * 获取虚拟设备详情
 * @param id
 * @returns
 */
export const useVirtualDevice = (id: string) => {
  const [state, getVirtualDevice] = useQuery(pal.getVirtualDevice, { virtualDeviceId: id });
  return [state, getVirtualDevice] as const;
};

/**
 * Api Error
 */
export const virtualDeviceApiErrorMap: { [key: string]: { [key: string]: string } } = {};
