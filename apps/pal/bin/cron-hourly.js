const { NestFactory } = require('@nestjs/core');
const dayjs = require('dayjs');

const { AppModule } = require('../dist/app.module');
const { DataAggScheduleService } = require('../dist/data-agg');
// const { DataAggregationService } = require('../dist/data-aggregation');
const { SubscriptionService } = require('../dist/subscription');
const {
  DeviceLogBackupService,
  DeviceLogBackupStatus,
  DeviceLogBackupScheduleService,
} = require('../dist/device-log');
const { AccessPolicyScheduleService } = require('../dist/access-policy');

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  const dataAggScheduleService = app.get(DataAggScheduleService);
  // const dataAggregationService = app.get(DataAggregationService);
  const subscriptionService = app.get(SubscriptionService);
  const accessPolicyScheduleService = app.get(AccessPolicyScheduleService);

  await dataAggScheduleService.pushHourlyAggregationTasks();

  // await dataAggregationService.pushHourlyCharAggTasks();
  await subscriptionService.pullPendingRenewSubscriptions();

  // 凌晨两点
  // if (dayjs().hour() === 2) {
  //   await processDeviceLogBackups(app);
  // }
  // await accessPolicyScheduleService.pushSyncTask();

  await app.close();
}

/**
 * 处理设备日志备份
 */
async function processDeviceLogBackups(app) {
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
    deviceLogBackupScheduleService.pushSaveToDiskTask(batch.map(item => item.id));
  
    taskCount += batch.length;
    offset += limit;
  }
  
  console.log('taskCount', taskCount);
}


bootstrap();
