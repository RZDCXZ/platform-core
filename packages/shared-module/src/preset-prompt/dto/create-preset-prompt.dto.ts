import { OmitType } from "@nestjs/swagger";

import { PresetPromptBaseDoc } from "../entities/preset-prompt.entity";

export class CreatePresetPromptDto extends OmitType(
  PresetPromptBaseDoc,
  [] as const,
) {}
