import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsOptional, IsString } from "class-validator";

/**
 * 联系信息
 */
@Schema({ _id: false })
export class ProviderContactDoc {
  /**
   * 联系人
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 电话
   */
  @IsOptional()
  @IsString()
  @Prop()
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @Prop()
  email?: string;

  /**
   * 网站
   **/
  @IsOptional()
  @IsString()
  @Prop()
  website?: string;

  /**
   * 备注
   **/
  @IsOptional()
  @IsString()
  @Prop()
  notes?: string;
}
export const ProviderContactSchema =
  SchemaFactory.createForClass(ProviderContactDoc);
export class ProviderContact extends ProviderContactDoc {}
