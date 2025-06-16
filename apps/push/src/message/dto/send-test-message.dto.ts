import { IsEnum, IsNotEmpty, IsObject, IsOptional } from "class-validator";

import { ProviderType } from "src/provider/entities/provider.entity";

export class SendTestMessageDto {
  /*
   *提供商类型
   */
  @IsNotEmpty()
  @IsEnum(ProviderType)
  providerType!: ProviderType;
  /*
   * 可以将短信用到的参数，或者手机号、模版id都放到这个字段，调用send方法前单独提出来作为参数
   */
  @IsOptional()
  @IsObject()
  configs?: Record<string, any>;
}
