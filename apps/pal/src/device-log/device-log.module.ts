import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { CRON_DEVICE_LOG_BACKUP } from "src/config/constants";
import { RedisLruModule } from "src/redis-lru";
import { UserModule } from "src/user";

import { DeviceLogBackupProcessor } from "./device-log-backup.processor";
import { DeviceLogBackupScheduleService } from "./device-log-backup.schedule.service";
import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogController } from "./device-log.controller";
import { DeviceLogService } from "./device-log.service";
import {
  DeviceLogBackup,
  DeviceLogBackupSchema,
} from "./entities/device-log-backup.entity";
import { DeviceLog, DeviceLogSchema } from "./entities/device-log.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeviceLog.name,
        schema: DeviceLogSchema,
      },
      {
        name: DeviceLogBackup.name,
        schema: DeviceLogBackupSchema,
      },
    ]),
    UserModule,
    AiotClientModule,
    RedisLruModule,
    BullModule.registerQueue({
      name: CRON_DEVICE_LOG_BACKUP,
    }),
  ],
  controllers: [DeviceLogController],
  providers: [
    DeviceLogService,
    DeviceLogBackupService,
    DeviceLogBackupScheduleService,
    DeviceLogBackupProcessor,
  ],
  exports: [DeviceLogService, DeviceLogBackupService],
})
export class DeviceLogModule {}
