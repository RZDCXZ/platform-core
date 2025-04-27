import { IsMongoId, IsNotEmpty, IsString } from "class-validator";

export class PalAppRedeemByCodeResult {
  /**
   * 促销 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  campaigId: string;

  /**
   * 促销名称
   */
  @IsNotEmpty()
  @IsString()
  campaigName: string;
}
