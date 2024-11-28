import { Module } from '@nestjs/common';

import { PmsClientModule } from 'src/pms-client';

import { DeviceService } from './device.service';

@Module({
  imports: [PmsClientModule],
  controllers: [],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}
