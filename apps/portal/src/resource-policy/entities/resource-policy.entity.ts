import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export enum ResourcePolicyScopeLevel {
  PARTNER = "PARTNER",
}

export enum ResourcePolicyResourceType {
  DEVICE_SERIES = "DEVICE_SERIES",
  PRODUCT = "PRODUCT",
  RESELLER = "RESELLER",
  CHARACTER = "CHARACTER",
  DEVICE_SELLER = "DEVICE_SELLER",
  DEVICE_MFR = "DEVICE_MFR",
  DEVICE_GEN_RECORD = "DEVICE_GEN_RECORD",
}

export const ResourcePolicyScopeLevelText = {
  [ResourcePolicyScopeLevel.PARTNER]: "合作伙伴",
};

export const ResourcePolicyResourceTypeText = {
  [ResourcePolicyResourceType.DEVICE_SERIES]: "设备系列",
  [ResourcePolicyResourceType.PRODUCT]: "产品",
  [ResourcePolicyResourceType.RESELLER]: "经销商",
  [ResourcePolicyResourceType.CHARACTER]: "角色",
  [ResourcePolicyResourceType.DEVICE_SELLER]: "销售渠道",
  [ResourcePolicyResourceType.DEVICE_MFR]: "制造商",
  [ResourcePolicyResourceType.DEVICE_GEN_RECORD]: "生产批次",
};

@Schema()
@SortFields(["displayOrder"])
export class ResourcePolicyDoc {
  /**
   * 显示名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  displayName!: string;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 范围层级
   */
  @IsNotEmpty()
  @IsEnum(ResourcePolicyScopeLevel)
  @ApiProperty({
    enum: ResourcePolicyScopeLevel,
    enumName: "ResourcePolicyScopeLevel",
  })
  @Prop()
  scopeLevel!: ResourcePolicyScopeLevel;

  /**
   * 范围
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  scope!: string;

  /**
   * 资源类型
   */
  @IsNotEmpty()
  @IsEnum(ResourcePolicyResourceType)
  @ApiProperty({
    enum: ResourcePolicyResourceType,
    enumName: "ResourcePolicyResourceType",
  })
  @Prop()
  resourceType!: ResourcePolicyResourceType;

  /**
   * 资源
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  resource!: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  displayOrder!: number;

  /**
   * 筛选参数
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  filters?: string[];

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 缩略图
   */
  @IsOptional()
  @IsString()
  @Prop()
  thumbnail?: string;
}

export const ResourcePolicySchema = helper(
  SchemaFactory.createForClass(ResourcePolicyDoc),
);

export class ResourcePolicy extends IntersectionType(
  ResourcePolicyDoc,
  MongoEntity,
) {}

export type ResourcePolicyDocument = ResourcePolicyDoc & Document;

ResourcePolicySchema.index(
  {
    scopeLevel: 1,
    scope: 1,
    resourceType: 1,
    resource: 1,
  },
  {
    unique: true,
  },
);
