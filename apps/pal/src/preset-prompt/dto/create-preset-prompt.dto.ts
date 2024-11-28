import { OmitType } from '@nestjs/swagger';

import { PresetPromptDoc } from '../entities/preset-prompt.entity';

export class CreatePresetPromptDto extends OmitType(
  PresetPromptDoc,
  [] as const,
) {}
