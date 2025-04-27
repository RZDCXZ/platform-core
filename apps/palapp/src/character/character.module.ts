import { Module } from "@nestjs/common";

import { ChatTopicModule } from "src/chat-topic";
import { PalClientModule } from "src/pal-client";
import { VirtualDeviceModule } from "src/virtual-device";

import { CharacterController } from "./character.controller";
import { CharacterService } from "./character.service";

@Module({
  imports: [PalClientModule, VirtualDeviceModule, ChatTopicModule],
  controllers: [CharacterController],
  providers: [CharacterService],
  exports: [CharacterService],
})
export class CharacterModule {}
