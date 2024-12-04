import { FamilyMemberRelationship } from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export const FamilyMemberRelationshipEnum: {
  [K in FamilyMemberRelationship]: K;
} = {
  MOM: 'MOM',
  DAD: 'DAD',
  GRANDMA: 'GRANDMA',
  GRANDPA: 'GRANDPA',
  UNCLE: 'UNCLE',
  AUNTIE: 'AUNTIE',
  SISTER: 'SISTER',
  BROTHER: 'BROTHER',
  OTHER: 'OTHER',
};

export class PalAppAcceptInviteVdFamilyMemberDto {
  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationshipEnum)
  @ApiProperty({
    enum: FamilyMemberRelationshipEnum,
    enumName: 'FamilyMemberRelationship',
  })
  relationship?: FamilyMemberRelationship;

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
