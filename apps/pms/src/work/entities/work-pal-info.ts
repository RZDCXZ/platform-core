import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject } from 'class-validator';

import { PalInfoUser } from '../entities/work-pal-user-info';
import { PalInfoVirtualDevice } from '../entities/work-pal-virtual-device';

export class WorkPalInfo {
  @IsNotEmpty()
  @IsObject()
  @ApiProperty()
  virtualDevice: PalInfoVirtualDevice;

  @IsNotEmpty()
  @IsObject()
  @ApiProperty()
  user: PalInfoUser;
}
