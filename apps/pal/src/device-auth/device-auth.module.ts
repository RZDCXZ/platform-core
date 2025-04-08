import { Module } from '@nestjs/common';

import { AiotClientModule } from 'src/aiot-client';
import { AuthClientModule } from 'src/auth-client';
import { DeviceLogModule } from 'src/device-log';
import { VirtualDeviceModule } from 'src/virtual-device';

import { DeviceAuthController } from './device-auth.controller';
import { DeviceAuthService } from './device-auth.service';

@Module({
  imports: [
    VirtualDeviceModule,
    DeviceLogModule,
    AuthClientModule,
    AiotClientModule,
  ],
  controllers: [DeviceAuthController],
  providers: [DeviceAuthService],
})
export class DeviceAuthModule {}
