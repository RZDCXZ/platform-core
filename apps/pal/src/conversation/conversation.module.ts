import { Module } from "@nestjs/common";

import { DeviceLogModule } from "src/device-log";
import { VirtualDeviceModule } from "src/virtual-device";

import { ConversationController } from "./conversation.controller";

@Module({
  imports: [DeviceLogModule, VirtualDeviceModule],
  controllers: [ConversationController],
})
export class ConversationModule {}
