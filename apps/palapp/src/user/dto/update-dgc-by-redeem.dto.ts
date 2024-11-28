import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateDgcByRedeem {
  /**
   * 礼品卡 code
   */
  @IsNotEmpty()
  @IsString()
  code: string;
}
