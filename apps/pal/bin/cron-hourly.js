const { NestFactory } = require('@nestjs/core');
const dayjs = require('@repo/ts-utils/dayjs');

const { AppModule } = require('../dist/app.module');
const { DataAggScheduleService } = require('../dist/data-agg');
const { SubscriptionService } = require('../dist/subscription');
const {
  DeviceLogBackupService,
  DeviceLogBackupStatus,
  DeviceLogBackupScheduleService,
} = require('../dist/device-log');
const { AccessPolicyScheduleService } = require('../dist/access-policy');

/**
 * 处理设备日志备份
 */
async function processDeviceLogBackups(app) {
  try {
    console.log('开始处理设备日志备份');
    // 生成备份记录
    const deviceLogBackupService = app.get(DeviceLogBackupService);
    const start = dayjs().subtract(1, 'week').startOf('day').toDate();
    const end = dayjs().subtract(1, 'day').endOf('day').toDate();
    await deviceLogBackupService.generate(start, end);

    // 推送保存硬盘任务
    const deviceLogBackupScheduleService = app.get(DeviceLogBackupScheduleService);
    const allDeviceLogBackups = await deviceLogBackupService.listAllRecoredWithId({
      status: DeviceLogBackupStatus.OPEN
    });
    const limit = 100;
    let offset = 0;
    let taskCount = 0;
    
    while (offset < allDeviceLogBackups.length) {
      const batch = allDeviceLogBackups.slice(offset, offset + limit);
      await deviceLogBackupScheduleService.pushSaveToDiskTask(batch.map(item => item.id));
    
      taskCount += batch.length;
      offset += limit;
    }
    
    console.log('设备日志备份处理完成，任务数量:', taskCount);
  } catch (error) {
    console.error('设备日志备份处理失败:', error);
  }
}

async function executeTask(name, task) {
  try {
    console.log(`开始执行任务: ${name}`);
    await task();
    console.log(`任务执行完成: ${name}`);
  } catch (error) {
    console.error(`任务执行失败: ${name}`, error);
  }
}

async function bootstrap() {
  // const app = await NestFactory.createApplicationContext(AppModule, {
  //   logger: ['error', 'warn'], // 只记录错误和警告
  // });

  // try {
  //   const dataAggScheduleService = app.get(DataAggScheduleService);
  //   const subscriptionService = app.get(SubscriptionService);
  //   const accessPolicyScheduleService = app.get(AccessPolicyScheduleService);

  //   // 并行执行所有任务
  //   const tasks = [
  //     executeTask('数据聚合', () => dataAggScheduleService.pushHourlyAggregationTasks()),
  //     executeTask('订阅更新', () => subscriptionService.pullPendingRenewSubscriptions()),
  //     executeTask('访问策略同步', () => accessPolicyScheduleService.pushSyncTask()),
  //   ];

  //   // 凌晨两点执行设备日志备份
  //   if (dayjs().hour() === 2) {
  //     tasks.push(executeTask('设备日志备份', () => processDeviceLogBackups(app)));
  //   }

  //   // 等待所有任务完成
  //   await Promise.all(tasks);
  //   console.log('所有定时任务执行完成');
  // } catch (error) {
  //   console.error('定时任务执行过程中发生错误:', error);
  // } finally {
  //   await app.close();
  // }
}

bootstrap();
