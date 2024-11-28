import { PickType } from '@nestjs/swagger';

import { GearDoc } from '../entities/gear.entity';

export class GetGearBySnDto extends PickType(GearDoc, ['sn']) {}
