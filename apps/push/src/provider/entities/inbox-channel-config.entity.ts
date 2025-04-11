import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import {
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';

@Schema({ _id: false })
export class InboxChannelConfigDoc {
  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;

  /**
   * 默认图标
   */
  @IsOptional()
  @IsString()
  @Prop()
  defaultIcon?: string;

  /**
   * 默认操作
   */
  @IsOptional()
  @IsString()
  @Prop()
  defaultAction?: string;

  /**
   * 最大保留天数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  maxRetention?: number;

  /**
   * 是否显示角标
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  badgeEnabled?: boolean;
}
export const InboxChannelConfigSchema = SchemaFactory.createForClass(
  InboxChannelConfigDoc,
);
export class InboxChannelConfig extends InboxChannelConfigDoc {}
