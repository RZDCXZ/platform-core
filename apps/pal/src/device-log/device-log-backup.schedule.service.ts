import { Injectable } from "@nestjs/common";

import { settings } from "src/config";
import { dayjs } from "src/lib/dayjs";

import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogBackupStatus } from "./entities/device-log-backup.entity";

@Injectable()
export class DeviceLogBackupScheduleService {
  constructor(
    private readonly deviceLogBackupService: DeviceLogBackupService,
  ) {}

  async generateAndSaveToDisk(startTime?: Date, endTime?: Date) {
    const start =
      startTime || dayjs().subtract(1, "week").startOf("day").toDate();
    const end = endTime || dayjs().subtract(1, "day").endOf("day").toDate();
    await this.deviceLogBackupService.generate(start, end);

    const limit = 100;
    const failedBackups: { id: string; error: any }[] = [];
    const maxRetryCount = settings.deviceLogBackup.maxRetryCount;

    while (true) {
      // 只查询重试次数小于最大重试次数的记录
      const backups = await this.deviceLogBackupService.list({
        _limit: limit,
        _offset: 0,
        status: DeviceLogBackupStatus.OPEN,
        retryCount_lt: maxRetryCount,
      });

      if (!backups.length) {
        break;
      }

      for (const backup of backups) {
        try {
          await this.deviceLogBackupService.saveToDisk(backup.id);
        } catch (error) {
          failedBackups.push({
            id: backup.id,
            error,
          });
        }
      }
    }
    return failedBackups;
  }
}
