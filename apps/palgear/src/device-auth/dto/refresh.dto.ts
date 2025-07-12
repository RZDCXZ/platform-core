import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class RefreshReqDto {
  /**
   * sn
   */
  @IsNotEmpty()
  @IsString()
  sn: string;
  /**
   * 时间戳 毫秒
   */
  @IsNotEmpty()
  @IsNumber()
  reqMilliSec: number;
}

export class RefreshTokenResult {
  @IsNotEmpty()
  @IsString()
  token: string;

  @IsNotEmpty()
  @IsNumber()
  expiryUnixSec: number;

  @IsNotEmpty()
  @IsString()
  gearId: string;
}
