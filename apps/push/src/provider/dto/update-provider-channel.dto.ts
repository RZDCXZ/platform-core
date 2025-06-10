import { Prop } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

import {
  EmailChannelConfig,
  EmailChannelConfigSchema,
} from "../entities/channel-config/email-channel-config.entity";
import {
  SMSChannelConfig,
  SMSChannelConfigSchema,
} from "../entities/channel-config/sms-channel-config.entity";

export class UpdateProviderChannelDto {
  /**
   * 普通短信配置
   */
  @IsOptional()
  @Type(() => SMSChannelConfig)
  @Prop({ type: SMSChannelConfigSchema })
  @ValidateNested()
  sms?: SMSChannelConfig;

  /**
   * 营销短信配置
   */
  @IsOptional()
  @Type(() => SMSChannelConfig)
  @Prop({ type: SMSChannelConfigSchema })
  @ValidateNested()
  marketSms?: SMSChannelConfig;

  /**
   * 普通邮件配置
   */
  @IsOptional()
  @Type(() => EmailChannelConfig)
  @Prop({ type: EmailChannelConfigSchema })
  @ValidateNested()
  email?: EmailChannelConfig;

  /**
   * 营销邮件配置
   */
  @IsOptional()
  @Type(() => EmailChannelConfig)
  @Prop({ type: EmailChannelConfigSchema })
  @ValidateNested()
  marketEmail?: EmailChannelConfig;
}
