import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { PresetPromptController } from "./preset-prompt.controller";
import { PresetPromptService } from "./preset-prompt.service";

@Module({
  imports: [PalClientModule],
  controllers: [PresetPromptController],
  providers: [PresetPromptService],
  exports: [PresetPromptService],
})
export class PresetPromptModule {}
