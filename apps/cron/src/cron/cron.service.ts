import {
  batchAggregateData,
  batchRenewSubscription,
  batchSyncAccessPolicy,
  generateDeviceLogBackups,
  listDeviceLogBackups,
  saveToDisk,
} from '@haivivi/pal-sdk-ts-fetch';
import { InjectQueue } from '@nestjs/bullmq';
import { HttpStatus, Injectable, OnModuleInit } from '@nestjs/common';
import dayjs from '@repo/ts-utils/dayjs';
import { Queue } from 'bullmq';

import { CronResult } from 'src/common';
import {
  CRON_ACCESS_POLICY_SYNC_ACTION,
  CRON_AGGREGATE_HOURLY_ACTION,
  CRON_RENEW_SUBSCRIPTION_ACTION,
  CRON_SAVE_TO_DISK_ACTION,
} from 'src/config/constants';

@Injectable()
export class CronService implements OnModuleInit {
  constructor(@InjectQueue('cron-queue') private cronQueue: Queue) {}

  async onModuleInit() {
    // // 添加定时任务，每分钟执行一次
    // await this.cronQueue.add(
    //   'minute-task',
    //   { timestamp: new Date() },
    //   { repeat: { pattern: '* * * * *' } },
    // );

    // // 添加定时任务，每小时执行一次
    // await this.cronQueue.add(
    //   'hourly-task',
    //   { timestamp: new Date() },
    //   { repeat: { pattern: '0 * * * *' } },
    // );

    // 添加数据聚合任务，每小时执行一次
    await this.cronQueue.add(
      CRON_AGGREGATE_HOURLY_ACTION,
      {},
      { repeat: { pattern: '0 * * * *' } },
    );

    // 添加订阅更新任务，每小时执行一次
    await this.cronQueue.add(
      CRON_RENEW_SUBSCRIPTION_ACTION,
      {},
      { repeat: { pattern: '0 * * * *' } },
    );

    // 添加访问策略同步任务，每小时执行一次
    await this.cronQueue.add(
      CRON_ACCESS_POLICY_SYNC_ACTION,
      {},
      { repeat: { pattern: '0 * * * *' } },
    );

    // 添加设备日志备份任务，凌晨两点执行
    await this.cronQueue.add(
      CRON_SAVE_TO_DISK_ACTION,
      {},
      { repeat: { pattern: '0 2 * * *' } },
    );
  }

  async getJobs() {
    return await this.cronQueue.getJobSchedulers();
  }

  async removeJob(key: string) {
    await this.cronQueue.removeJobScheduler(key);
    return { message: `Job ${key} removed successfully` };
  }

  async execAggregateDataJob(): Promise<CronResult> {
    const result: CronResult = {
      success: true,
      message: 'ok',
    };
    try {
      const res = await batchAggregateData();
      if (res.response.status !== HttpStatus.NO_CONTENT) {
        result.success = false;
        result.message = `数据聚合失败: ${res.response}`;
      }
    } catch (e) {
      result.success = false;
      result.message = `数据聚合失败: ${e}`;
    }
    return result;
  }

  async execRenewSubscriptionJob(): Promise<CronResult> {
    const result: CronResult = {
      success: true,
      message: 'ok',
    };
    try {
      const res = await batchRenewSubscription();
      if (res.response.status !== HttpStatus.NO_CONTENT) {
        result.success = false;
        result.message = `订阅更新失败: ${res.response}`;
      }
    } catch (e) {
      result.success = false;
      result.message = `订阅更新异常: ${e}`;
    }
    return result;
  }

  async execSyncAccessPolicyJob(): Promise<CronResult> {
    const result: CronResult = {
      success: true,
      message: 'ok',
    };
    try {
      const res = await batchSyncAccessPolicy();
      if (res.response.status !== HttpStatus.NO_CONTENT) {
        result.success = false;
        result.message = `访问策略同步失败: ${res.response}`;
      }
    } catch (e) {
      result.success = false;
      result.message = `访问策略同步异常: ${e}`;
    }
    return result;
  }

  async generateDeviceLogBackups(): Promise<void> {
    const start = dayjs().subtract(1, 'week').startOf('day').toDate();
    const end = dayjs().subtract(1, 'day').endOf('day').toDate();
    const result = await generateDeviceLogBackups({
      body: { start, end },
    });
    if (result.response.status !== HttpStatus.NO_CONTENT) {
      throw new Error(
        `generateDeviceLogBackups failed, start:${start}, end:${end}, ${result.response}`,
      );
    }
  }

  async listDeviceLogBackups(offset: number, limit: number): Promise<string[]> {
    const result = await listDeviceLogBackups({
      query: { _limit: limit, _offset: offset, status: 'OPEN' },
    });
    if (result.response.status !== HttpStatus.OK) {
      throw new Error(
        `listDeviceLogBackups failed, offset: ${offset}, limit: ${limit}, ${result.response}`,
      );
    }
    return result.data.map((v) => v.id);
  }

  async saveToDisk(deviceLogBackupId: string): Promise<void> {
    const result = await saveToDisk({
      path: { deviceLogBackupId },
    });
    if (result.response.status !== HttpStatus.CREATED) {
      throw new Error(
        `saveToDisk failed, deviceLogBackupId: ${deviceLogBackupId}, ${result.response}`,
      );
    }
  }

  async execBackupDeviceLogJob(): Promise<CronResult> {
    const result: CronResult = {
      success: true,
      message: 'ok',
    };
    try {
      // 生成备份记录
      await this.generateDeviceLogBackups();

      const limit = 100;
      let offset = 0;
      let backups = await this.listDeviceLogBackups(offset, limit);
      while (backups.length) {
        for (const deviceLogBackupId of backups) {
          await this.saveToDisk(deviceLogBackupId);
        }
        offset += limit;
        backups = await this.listDeviceLogBackups(offset, limit);
      }
    } catch (e) {
      result.success = false;
      result.message = `设备日志备份异常: ${e}`;
    }
    return result;
  }
}
