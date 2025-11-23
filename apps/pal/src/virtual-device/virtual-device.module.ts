import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import { CharacterModule } from "src/character";
import { ChatTopicModule } from "src/chat-topic";
import { JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE } from "src/config/constants";
import { DeviceLogModule } from "src/device-log";
import { MqttModule } from "src/mqtt";
import { OrderModule } from "src/order";
import { PlanModule } from "src/plan";
import { PlaylistSchema } from "src/playlist";
import { RedisModule } from "src/redis";
import { UserModule } from "src/user";

import {
  VirtualDevice,
  VirtualDeviceSchema,
} from "./entities/virtual-device.entity";
import { VirtualDeviceComplianceProcessor } from "./virtual-device-compliance.processor";
import { VirtualDeviceComplianceService } from "./virtual-device-compliance.service";
import { VirtualDeviceController } from "./virtual-device.controller";
import { VirtualDeviceListener } from "./virtual-device.listener";
import { VirtualDeviceService } from "./virtual-device.service";

@Module({
  imports: [
    DeviceLogModule,
    MongooseModule.forFeature([
      {
        name: VirtualDevice.name,
        schema: VirtualDeviceSchema,
      },
      {
        name: "Playlist",
        schema: PlaylistSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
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
    CharacterModule,
    AuthClientModule,
    AiotClientModule,
    OrderModule,
    PlanModule,
    UserModule,
    MqttModule,
    RedisModule,
    ChatTopicModule,
  ],
  controllers: [VirtualDeviceController],
  providers: [
    VirtualDeviceService,
    VirtualDeviceListener,
    VirtualDeviceComplianceService,
    VirtualDeviceComplianceProcessor,
  ],
  exports: [VirtualDeviceService, VirtualDeviceComplianceService],
})
export class VirtualDeviceModule {}
