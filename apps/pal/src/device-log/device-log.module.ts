import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { UserModule } from 'src/user';

import { DeviceLogBackupScheduleService } from './device-log-backup-schedule.service';
import { DeviceLogBackupService } from './device-log-backup.service';
import {
  DeviceLogBackupQueueName,
  DeviceLogDailyBackupProcessor,
} from './device-log-daily-backup-processor';
import { DeviceLogController } from './device-log.controller';
import { DeviceLogService } from './device-log.service';
import {
  DeviceLogBackup,
  DeviceLogBackupSchema,
} from './entities/device-log-backup.entity';
import { DeviceLog, DeviceLogSchema } from './entities/device-log.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DeviceLog.name, schema: DeviceLogSchema },
      { name: DeviceLogBackup.name, schema: DeviceLogBackupSchema },
    ]),
    UserModule,
    AiotClientModule,
    BullModule.registerQueue({
      name: DeviceLogBackupQueueName,
    }),
  ],
  controllers: [DeviceLogController],
  providers: [
    DeviceLogService,
    DeviceLogBackupService,
    DeviceLogBackupScheduleService,
    DeviceLogDailyBackupProcessor,
  ],
  exports: [DeviceLogService, DeviceLogBackupService],
})
export class DeviceLogModule {}
