import { IsEnum, IsNotEmpty, IsObject, IsOptional } from "class-validator";

import { ProviderType } from "src/provider/entities/provider.entity";

export class SendTestMessageDto {
  /*
   * Provider type
   */
  @IsNotEmpty()
  @IsEnum(ProviderType)
  providerType!: ProviderType;

  @IsOptional()
  @IsObject()
  configs?: Record<string, any>;
}
