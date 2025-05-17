import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  PresetPrompt,
  PresetPromptSchema,
} from "./entities/preset-prompt.entity";
import { PresetPromptController } from "./preset-prompt.controller";
import { PresetPromptService } from "./preset-prompt.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PresetPrompt.name,
        schema: PresetPromptSchema,
      },
    ]),
  ],
  controllers: [PresetPromptController],
  providers: [PresetPromptService],
  exports: [PresetPromptService],
})
export class PresetPromptModule {}
