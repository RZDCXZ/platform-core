import { OmitType, PartialType } from '@nestjs/swagger';

import { AddMaterialResourceDto } from './add-resource.dto';

export class UpdateMaterialResourceDto extends PartialType(
  OmitType(AddMaterialResourceDto, [] as const),
) {}
