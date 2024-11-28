import { IsMongoId, IsNotEmpty } from 'class-validator';

import { Campaign } from 'src/campaign';

export class RedeemByCodeResult {
  /**
   * 促销
   */
  @IsNotEmpty()
  @IsMongoId()
  campaign: Campaign;
}
