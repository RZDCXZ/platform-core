import {
  FamilyMemberRelationship,
  FamilyMemberRelationshipType,
} from '@haivivi/pal-sdk-ts';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class PalAppAcceptInviteVdFamilyMemberDto {
  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationship)
  @ApiProperty({
    enum: FamilyMemberRelationship,
    enumName: 'FamilyMemberRelationship',
  })
  relationship?: FamilyMemberRelationshipType;

  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  code: string;

  /**
   * 邀请 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  invitationId: string;
}

export class PalAppRejectInvitationDto {
  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  code: string;
}
