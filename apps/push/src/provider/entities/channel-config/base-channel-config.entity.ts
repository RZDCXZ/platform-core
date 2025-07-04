import { Prop } from "@nestjs/mongoose";
import { IsBoolean, IsNotEmpty } from "class-validator";

export class BaseChannelConfig {
  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;
}
