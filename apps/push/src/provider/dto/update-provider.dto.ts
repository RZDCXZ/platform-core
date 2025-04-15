import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { ProviderDoc } from '../entities/provider.entity';

import { CreateProviderDto } from './create-provider.dto';

export class UpdateProviderDto extends IntersectionType(
  PartialType(CreateProviderDto),
  PickType(ProviderDoc, ['updateBy']),
) {}
