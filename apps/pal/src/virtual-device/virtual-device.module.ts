import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { CharacterModule } from 'src/character';
import { ChatTopicModule } from 'src/chat-topic';
import { DeviceModule } from 'src/device';
import { DeviceLogModule } from 'src/device-log';
import { MqttModule } from 'src/mqtt';
import { OrderModule } from 'src/order';
import { PlanModule } from 'src/plan';
import { UserModule } from 'src/user';

import {
  VirtualDevice,
  VirtualDeviceSchema,
} from './entities/virtual-device.entity';
import { VirtualDeviceController } from './virtual-device.controller';
import { VirtualDeviceListener } from './virtual-device.listener';
import { VirtualDeviceService } from './virtual-device.service';

@Module({
  imports: [
    DeviceLogModule,
    MongooseModule.forFeature([
      { name: VirtualDevice.name, schema: VirtualDeviceSchema },
    ]),
    CharacterModule,
    DeviceModule,
    AiotClientModule,
    OrderModule,
    PlanModule,
    UserModule,
    MqttModule,
    ChatTopicModule,
  ],
  controllers: [VirtualDeviceController],
  providers: [VirtualDeviceService, VirtualDeviceListener],
  exports: [VirtualDeviceService],
})
export class VirtualDeviceModule {}
