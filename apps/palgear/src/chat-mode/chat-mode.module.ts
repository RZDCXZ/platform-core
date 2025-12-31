import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { ChatModeController } from "./chat-mode.controller";
import { ChatModeService } from "./chat-mode.service";

@Module({
  imports: [PalClientModule],
  controllers: [ChatModeController],
  providers: [ChatModeService],
  exports: [ChatModeService],
})
export class ChatModeModule {}
