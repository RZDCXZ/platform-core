const { NestFactory } = require('@nestjs/core');
const utc = require('dayjs/plugin/utc');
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

dayjs.extend(utc);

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

  const now = dayjs.utc();

  // 凌晨两点
  if (now.hour() === 2) {
    // 生成备份
    const deviceLogBackupService = app.get(DeviceLogBackupService);
    // utc时间的前一天结束
    const deadline = now.subtract(1, 'day').endOf('day').toDate();
    await deviceLogBackupService.generate(deadline);
    const openDeviceLogBackups = await deviceLogBackupService.list({
      filter: {
        status: DeviceLogBackupStatus.OPEN,
      },
    });

    // 发送任务
    const deviceLogBackupScheduleService = app.get(
      DeviceLogBackupScheduleService,
    );
    for (const deviceLogBackup of openDeviceLogBackups) {
      await deviceLogBackupScheduleService.pushSaveToDiskTask(
        deviceLogBackup.id,
      );
    }
  }

  await app.close();
}

bootstrap();
