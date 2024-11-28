import { Module } from '@nestjs/common';

import { AiotClientModule } from 'src/aiot-client';
import { DeviceModule } from 'src/device';
import { DeviceLogModule } from 'src/device-log';
import { PaymentModule } from 'src/payment';
import { UserModule } from 'src/user';
import { VirtualDeviceModule } from 'src/virtual-device';

import { CustomerComplaintController } from './customer-complaint.controller';

@Module({
  imports: [
    UserModule,
    DeviceModule,
    VirtualDeviceModule,
    PaymentModule,
    DeviceLogModule,
    AiotClientModule,
  ],
  controllers: [CustomerComplaintController],
})
export class CustomerComplaintModule {}
