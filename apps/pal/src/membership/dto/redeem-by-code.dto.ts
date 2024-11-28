import { IsMongoId, IsNotEmpty } from 'class-validator';

export class RedeemByCodeDto {
  /**
   * 用户 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 礼品卡 code
   */
  @IsNotEmpty()
  code: string;
}
