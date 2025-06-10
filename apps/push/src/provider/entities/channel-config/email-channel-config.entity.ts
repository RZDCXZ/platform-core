import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsNotEmpty, IsString } from "class-validator";

import { BaseChannelConfig } from "./base-channel-config.entity";

@Schema({ _id: false })
export class EmailChannelConfigDoc extends BaseChannelConfig {
  /**
   * 发件箱
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  outbox!: string;
}
export const EmailChannelConfigSchema = SchemaFactory.createForClass(
  EmailChannelConfigDoc,
);
export class EmailChannelConfig extends EmailChannelConfigDoc {}
