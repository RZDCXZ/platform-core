import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { UserModule } from 'src/user';

import { DeviceLogController } from './device-log.controller';
import { DeviceLogService } from './device-log.service';
import { DeviceLog, DeviceLogSchema } from './entities/device-log.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DeviceLog.name, schema: DeviceLogSchema },
    ]),
    UserModule,
    AiotClientModule,
  ],
  controllers: [DeviceLogController],
  providers: [DeviceLogService],
  exports: [DeviceLogService],
})
export class DeviceLogModule {}
