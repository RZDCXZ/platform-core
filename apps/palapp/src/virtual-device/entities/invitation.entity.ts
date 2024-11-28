import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class PalAppVdInvitationResult {
  /**
   * 邀请链接
   */
  @IsNotEmpty()
  @IsString()
  url: string;

  /**
   * 邀请 code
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
