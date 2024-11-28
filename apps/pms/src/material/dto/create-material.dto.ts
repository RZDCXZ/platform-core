import { OmitType } from '@nestjs/swagger';

import { MaterialDoc } from '../entities/material.entity';

export class CreateMaterialDto extends OmitType(MaterialDoc, [
  'bom',
  'resources',
  'code',
]) {}
