import { PickType } from '@nestjs/swagger';

import { GearDoc } from '../entities/gear.entity';

export class GetGearByEidDto extends PickType(GearDoc, ['eid']) {}
