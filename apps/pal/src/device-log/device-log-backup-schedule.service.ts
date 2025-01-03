import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';

import {
  DeviceLogBackupQueueName,
  SaveToDiskActionName,
} from './device-log-daily-backup-processor';

@Injectable()
export class DeviceLogBackupScheduleService {
  constructor(
    @InjectQueue(DeviceLogBackupQueueName)
    private readonly deviceLogBackupQueue: Queue,
  ) {}

  async pushSaveToDiskTask(deviceLogBackupId: string) {
    await this.deviceLogBackupQueue.add(SaveToDiskActionName, {
      deviceLogBackupId,
    });
  }
}
