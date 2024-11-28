import { PartialType, PickType } from '@nestjs/swagger';

import { VdFamilyMemberDoc } from '../entities/virtual-device.entity';

export class UpdateVdFamilyMemberDto extends PartialType(
  PickType(VdFamilyMemberDoc, ['relationship']),
) {}
