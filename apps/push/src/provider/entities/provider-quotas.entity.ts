import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsNumber, IsOptional, ValidateNested } from "class-validator";

export enum ProviderQuotaResetPeriod {
  DAILY = "DAILY",
  MONTHLY = "MONTHLY",
  NEVER = "NEVER",
}
/**
 * 配额信息
 */
@Schema({ _id: false })
export class ProviderQuotaDoc {
  /**
   * 限额
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  limit?: number;

  /**
   * 已使用
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  used?: number;

  /**
   * 重置周期
   */
  @IsOptional()
  @IsEnum(ProviderQuotaResetPeriod)
  @ApiProperty({
    enum: ProviderQuotaResetPeriod,
    enumName: "ProviderQuotaResetPeriod",
  })
  @Prop()
  reset?: ProviderQuotaResetPeriod;
}
export const ProviderQuotaSchema =
  SchemaFactory.createForClass(ProviderQuotaDoc);
export class ProviderQuota extends ProviderQuotaDoc {}

@Schema({ _id: false })
export class ProviderQuotaConfigDoc {
  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  appPush?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  sms?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  email?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  inbox?: ProviderQuota;
}
export const ProviderQuotaConfigSchema = SchemaFactory.createForClass(
  ProviderQuotaConfigDoc,
);
export class ProviderQuotaConfig extends ProviderQuotaConfigDoc {}
