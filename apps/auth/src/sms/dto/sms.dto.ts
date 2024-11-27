import { IsJSON, IsNotEmpty, IsString } from 'class-validator';

export class SendCaptchaSmsDto {
  @IsNotEmpty()
  @IsString()
  // TODO: 兼容国际手机号
  // @IsMobilePhone('zh-CN', { strictMode: false }, { message: 'invalid phone number' })
  phoneNumbers: string;

  @IsNotEmpty()
  @IsJSON()
  code: string;

  /**
   * 区号，必填
   */
  @IsNotEmpty()
  @IsString()
  dialingPrefix: string;
}
