import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import { Character } from 'src/character';
import { Voice } from 'src/voice';

import { AccessPolicyDoc } from '../entities/access-policy.entity';

export class AccessPolicyListResult extends AccessPolicyDoc {
  @IsOptional()
  @ApiProperty({ type: Character })
  character?: Character;

  @IsOptional()
  @ApiProperty({ type: Voice })
  voice?: Voice;
}
