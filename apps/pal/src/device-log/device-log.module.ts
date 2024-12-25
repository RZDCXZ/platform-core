import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { UserModule } from 'src/user';

import { DeviceLogBackupService } from './device-log-backup.service';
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
  ],
  controllers: [DeviceLogController],
  providers: [DeviceLogService, DeviceLogBackupService],
  exports: [DeviceLogService, DeviceLogBackupService],
})
export class DeviceLogModule {}
