import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { DeviceLogBackupService } from './device-log-backup.service';

export const DeviceLogBackupQueueName = 'device-log-daily-backup-processor';
export const SaveToDiskActionName = 'save-to-disk-action';

@Processor(DeviceLogBackupQueueName)
export class DeviceLogDailyBackupProcessor {
  constructor(
    private readonly deviceLogBackupService: DeviceLogBackupService,
  ) {}

  @Process(SaveToDiskActionName)
  async handleSaveToDisk(job: Job) {
    const { deviceLogBackupId } = job.data;
    await this.deviceLogBackupService.saveToDisk(deviceLogBackupId);
  }
}
