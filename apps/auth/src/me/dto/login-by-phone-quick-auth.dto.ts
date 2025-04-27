import { IsNotEmpty, IsString } from "class-validator";

export class LoginByPhoneQuickAuthDto {
  /**
   * 提供商证返回的token
   */
  @IsNotEmpty()
  @IsString()
  token: string;

  /**
   * 命名空间/域
   */
  @IsNotEmpty()
  @IsString()
  scope: string;
}
