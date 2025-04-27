import { PartialType } from "@nestjs/swagger";

import { CreatePresetPromptDto } from "./create-preset-prompt.dto";

export class UpdatePresetPromptDto extends PartialType(CreatePresetPromptDto) {}
