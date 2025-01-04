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

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  const dataAggScheduleService = app.get(DataAggScheduleService);
  // const dataAggregationService = app.get(DataAggregationService);
  const subscriptionService = app.get(SubscriptionService);

  await dataAggScheduleService.pushHourlyAggregationTasks();

  // await dataAggregationService.pushHourlyCharAggTasks();
  await subscriptionService.pullPendingRenewSubscriptions();

  // 凌晨两点
  if (now.hour() === 2) {
    await processDeviceLogBackups(app);
  }

  await app.close();
}

/**
 * 处理设备日志备份
 */
async function processDeviceLogBackups(app) {
  // 生成备份记录
  const deviceLogBackupService = app.get(DeviceLogBackupService);
  const deadline = dayjs().startOf('day').toDate();
  await deviceLogBackupService.generate(deadline);

  // 推送保存硬盘任务
  const deviceLogBackupScheduleService = app.get(DeviceLogBackupScheduleService);
  const limit = 100; // 每页请求的条数
  let offset = 0;

  while (true) {
    // 使用 limit 和 offset 获取分页数据
    const openDeviceLogBackups = await deviceLogBackupService.list({
      status: DeviceLogBackupStatus.OPEN,
      _limit: limit,
      _offset: offset,
    });
    // 如果当前页没有数据，终止循环
    if (!openDeviceLogBackups.length) break;

    // 并发处理当前页的数据
    await Promise.all(
      openDeviceLogBackups.map((deviceLogBackup) =>
        deviceLogBackupScheduleService.pushSaveToDiskTask(deviceLogBackup.id),
      ),
    );

    // 更新偏移量
    offset += limit;
  }
}


bootstrap();
