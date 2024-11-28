import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { FamilyMemberRelationship } from 'src/virtual-device';

export class AcceptInvitationDto {
  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  email?: string;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationship)
  @ApiProperty({
    enum: FamilyMemberRelationship,
    enumName: 'FamilyMemberRelationship',
  })
  relationship?: FamilyMemberRelationship;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  code: string;
}

export class RejectInvitationDto {
  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  code: string;
}
