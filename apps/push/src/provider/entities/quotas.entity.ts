import { Prop } from "@nestjs/mongoose";
import { IsNotEmpty, IsNumber } from "class-validator";

import { ChannelType } from "./channel-config/channel-config.entity";

export class Quotas {
  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  type!: ChannelType;
}
