import { PartialType } from '@nestjs/swagger';

import { CreateTtsModelDto } from './create-tts-model.dto';

export class UpdateTtsModelDto extends PartialType(CreateTtsModelDto) {}
