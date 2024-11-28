import { OmitType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { PalUserDoc } from '../entities/user.entity';

export class CreatePalUserDto extends OmitType(PalUserDoc, [
  // 'lastSeenAt',
  // 'lastLoginIp',
  // 'registerIp',
  'scope',
  '_password',
]) {
  /**
   * 密码
   */
  @IsOptional()
  @IsString()
  password?: string;
}
