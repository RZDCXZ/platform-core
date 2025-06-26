import { Injectable } from "@nestjs/common";
import dayjs from "@repo/ts-utils/dayjs";

import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogBackupStatus } from "./entities/device-log-backup.entity";

@Injectable()
export class DeviceLogBackupScheduleService {
  constructor(
    private readonly deviceLogBackupService: DeviceLogBackupService,
  ) {}

  async generateAndSaveToDisk() {
    const start = dayjs().subtract(1, "week").startOf("day").toDate();
    const end = dayjs().subtract(1, "day").endOf("day").toDate();
    await this.deviceLogBackupService.generate(start, end);
    const limit = 100;
    let offset = 0;
    let backups = await this.deviceLogBackupService.list({
      _limit: limit,
      _offset: offset,
      status: DeviceLogBackupStatus.OPEN,
    });
    const failedBackups: { id: string; error: any }[] = [];
    while (backups.length) {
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
      offset += limit;
      backups = await this.deviceLogBackupService.list({
        _limit: limit,
        _offset: offset,
        status: DeviceLogBackupStatus.OPEN,
      });
    }
    return failedBackups;
  }
}
