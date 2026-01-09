import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Voice, VoiceSchema } from "src/voice/entities/voice.entity";

import { TtsModel, TtsModelSchema } from "./entities/tts-model.entity";
import { TtsModelController } from "./tts-model.controller";
import { TtsModelService } from "./tts-model.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TtsModel.name,
        schema: TtsModelSchema,
      },
      {
        name: Voice.name,
        schema: VoiceSchema,
      },
    ]),
  ],
  controllers: [TtsModelController],
  providers: [TtsModelService],
  exports: [TtsModelService],
})
export class TtsModelModule {}
