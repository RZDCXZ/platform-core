import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_DEVICE_LOG_BACKUP,
  CRON_DEVICE_LOG_BACKUP,
} from "src/config/constants";

import { DeviceLogBackupScheduleService } from "./device-log-backup.schedule.service";

interface DeviceLogBackupJobData {
  startTime?: string | Date;
  endTime?: string | Date;
}

@Processor(CRON_DEVICE_LOG_BACKUP)
@Injectable()
export class DeviceLogBackupProcessor implements OnModuleInit {
  constructor(
    private readonly deviceLogBackupScheduleService: DeviceLogBackupScheduleService,
    @InjectQueue(CRON_DEVICE_LOG_BACKUP)
    private readonly queue: Queue<DeviceLogBackupJobData>,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- for debugging
    console.log(`Scheduling job at 2 am: ${ACTION_DEVICE_LOG_BACKUP}`);
    // 凌晨两点执行
    await this.queue.add(
      ACTION_DEVICE_LOG_BACKUP,
      {},
      { repeat: { cron: "0 2 * * *" } },
    );
  }

  @Process(ACTION_DEVICE_LOG_BACKUP)
  async handleDeviceLogBackup(job: Job<DeviceLogBackupJobData>) {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");

      // 从job数据中获取可选的时间参数
      const { startTime, endTime } = job.data || {};
      const parsedStartTime = startTime ? new Date(startTime) : undefined;
      const parsedEndTime = endTime ? new Date(endTime) : undefined;

      if (parsedStartTime) {
        job.log(`Using custom start time: ${parsedStartTime.toISOString()}`);
      }
      if (parsedEndTime) {
        job.log(`Using custom end time: ${parsedEndTime.toISOString()}`);
      }

      const failedBackups =
        await this.deviceLogBackupScheduleService.generateAndSaveToDisk(
          parsedStartTime,
          parsedEndTime,
        );
      job.log("generateAndSaveToDisk executed");
      if (failedBackups.length > 0) {
        result.success = false;
        result.message = `部分备份失败，共 ${failedBackups.length} 个`;
        result.data = failedBackups;
        job.log(`Failed backups: ${JSON.stringify(failedBackups)}`);
      } else {
        job.log("All backups succeeded");
      }
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
