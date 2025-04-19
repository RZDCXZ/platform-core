import { PartialType } from "@nestjs/swagger";

import { CreateTunedLLMDto } from "./create-tuned-llm.dto";

export class UpdateTunedLLMDto extends PartialType(CreateTunedLLMDto) {}
