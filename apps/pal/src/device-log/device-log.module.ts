import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import {
  CRON_DEVICE_LOG_BACKUP,
  JOB_COMPLIANCE_CHECK_DEVICE_LOG,
} from "src/config/constants";
import { RedisModule } from "src/redis";
import { RedisLruModule } from "src/redis-lru";
import { UserModule } from "src/user";

import { DeviceLogBackupProcessor } from "./device-log-backup.processor";
import { DeviceLogBackupScheduleService } from "./device-log-backup.schedule.service";
import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogComplianceProcessor } from "./device-log-compliance.processor";
import { DeviceLogComplianceService } from "./device-log-compliance.service";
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
    AuthClientModule,
    AiotClientModule,
    RedisLruModule,
    RedisModule,
    BullModule.registerQueue({
      name: CRON_DEVICE_LOG_BACKUP,
    }),
    BullModule.registerQueue({
      name: JOB_COMPLIANCE_CHECK_DEVICE_LOG,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    }),
  ],
  controllers: [DeviceLogController],
  providers: [
    DeviceLogService,
    DeviceLogBackupService,
    DeviceLogBackupScheduleService,
    DeviceLogBackupProcessor,
    DeviceLogComplianceService,
    DeviceLogComplianceProcessor,
  ],
  exports: [
    DeviceLogService,
    DeviceLogBackupService,
    DeviceLogComplianceService,
  ],
})
export class DeviceLogModule {}
