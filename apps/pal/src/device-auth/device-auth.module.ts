import { Module } from '@nestjs/common';

import { AiotClientModule } from 'src/aiot-client';
import { AuthClientModule } from 'src/auth-client';
import { DeviceLogModule } from 'src/device-log';
// eslint-disable-next-line import/order
import { DeviceModule } from 'src/device/device.module';
import { VirtualDeviceModule } from 'src/virtual-device';

import { DeviceAuthController } from './device-auth.controller';
import { DeviceAuthService } from './device-auth.service';

@Module({
  imports: [
    VirtualDeviceModule,
    DeviceModule,
    DeviceLogModule,
    AuthClientModule,
    AiotClientModule,
  ],
  controllers: [DeviceAuthController],
  providers: [DeviceAuthService],
})
export class DeviceAuthModule {}
