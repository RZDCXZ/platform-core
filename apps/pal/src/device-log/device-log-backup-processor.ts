import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { DeviceLogBackupService } from './device-log-backup.service';

export const DeviceLogBackupQueueName = 'device-log-backup-processor';
export const SaveToDiskActionName = 'save-to-disk-action';

@Processor(DeviceLogBackupQueueName)
export class DeviceLogBackupProcessor {
  constructor(
    private readonly deviceLogBackupService: DeviceLogBackupService,
  ) {}

  @Process(SaveToDiskActionName)
  async handleSaveToDisk(job: Job) {
    const { deviceLogBackupIds = [] } = job.data;
    for (const deviceLogBackupId of deviceLogBackupIds) {
      await this.deviceLogBackupService.saveToDisk(deviceLogBackupId);
    }
  }
}
