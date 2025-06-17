import { IsEnum, IsNotEmpty, IsObject, IsOptional } from "class-validator";

import { ProviderType } from "src/provider/entities/provider.entity";

export class SendTestMessageDto {
  /*
   * Provider type
   */
  @IsNotEmpty()
  @IsEnum(ProviderType)
  providerType!: ProviderType;

  /*
   * Configuration for different providers
   *
   * For SMS (HUOSHANYUN):
   * - phone: recipient phone number
   * - templateId: SMS template ID
   * - signature: SMS signature
   * - templateParams: SMS template parameters
   *
   * For Email (NODEMAILER):
   * SMTP config is hardcoded in settings (same as auth service)
   * Only need to specify:
   * - to: recipient email address
   * - subject: email subject (optional)
   * - htmlContent: email HTML content (optional)
   */
  @IsOptional()
  @IsObject()
  configs?: Record<string, any>;
}
