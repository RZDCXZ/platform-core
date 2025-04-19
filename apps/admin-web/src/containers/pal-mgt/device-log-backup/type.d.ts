import { DeviceLog, DeviceLogBackup } from '@haivivi/pal-sdk-ts';

export interface OutletContextData {
  deviceLogBackup: DeviceLogBackup;
  backupDeviceLog: DeviceLog;
}
