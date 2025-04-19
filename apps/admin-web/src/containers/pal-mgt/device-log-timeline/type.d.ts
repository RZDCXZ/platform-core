import { DeviceLog } from '@haivivi/pal-sdk-ts';

export interface OutletContextData {
  deviceLog: DeviceLog;
  refreshDeviceLog: () => void;
}
