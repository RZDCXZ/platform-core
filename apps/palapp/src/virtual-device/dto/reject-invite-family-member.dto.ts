import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class PalAppRejectInviteVdFamilyMemberDto {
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
