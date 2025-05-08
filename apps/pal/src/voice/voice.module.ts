import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MqttModule } from "src/mqtt";

import { Voice, VoiceSchema } from "./entities/voice.entity";
import { VoiceController } from "./voice.controller";
import { VoiceListener } from "./voice.listener";
import { VoiceService } from "./voice.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Voice.name,
        schema: VoiceSchema,
      },
    ]),
    MqttModule,
  ],
  controllers: [VoiceController],
  providers: [VoiceService, VoiceListener],
  exports: [VoiceService],
})
export class VoiceModule {}
