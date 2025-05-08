import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDefined,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

/**
 * ACL
 */
@Schema({ _id: false })
class AclDoc {
  /**
   * 角色范围
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  roles?: string[];

  /**
   * 报告的用户范围
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  namespaces?: string[];

  /**
   * 产品数据范围
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  products?: string[];
}

const AclSchema = SchemaFactory.createForClass(AclDoc);
class Acl extends AclDoc {}

export enum WarehouseType {
  /**
   * 普通仓
   */
  NORMAL = "NORMAL",
  /**
   * 售后仓
   */
  AFTER_SALE = "AFTER_SALE",
}

/**
 * 旺店通委外序列-仓库
 */
@Schema({ _id: false })
class WarehouseDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  @IsNotEmpty()
  @IsEnum(WarehouseType)
  @ApiProperty({
    enum: WarehouseType,
    enumName: "WarehouseType",
  })
  @Prop()
  type!: WarehouseType;
}

const WarehouseSchema = SchemaFactory.createForClass(WarehouseDoc);
class Warehouse extends WarehouseDoc {}

export enum OutboundType {
  /**
   * 零售
   */
  RETAIL = "RETAIL",

  /**
   * 批发
   */
  WHOLESALE = "WHOLESALE",
}

/**
 * 旺店通委外序列-店铺
 */
@Schema({ _id: false })
class StoreDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 经销商
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  reseller!: string;

  @IsNotEmpty()
  @IsEnum(OutboundType)
  @ApiProperty({
    enum: OutboundType,
    enumName: "OutboundType",
  })
  @Prop()
  outboundType!: OutboundType;
}

const StoreSchema = SchemaFactory.createForClass(StoreDoc);
class Store extends StoreDoc {}

/**
 * 旺店通委外序列
 */
@Schema({ _id: false })
class SyncConfigWdtWeiWaiXuLieDoc {
  @IsOptional()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => Warehouse)
  @Prop({
    type: [WarehouseSchema],
    default: [],
  })
  warehouse?: Warehouse[];

  @IsOptional()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => Store)
  @Prop({
    type: [StoreSchema],
    default: [],
  })
  store?: Store[];
}

const SyncConfigWdtWeiWaiXuLieSchema = SchemaFactory.createForClass(
  SyncConfigWdtWeiWaiXuLieDoc,
);
class SyncConfigWdtWeiWaiXuLie extends SyncConfigWdtWeiWaiXuLieDoc {}

@Schema()
export class PartnerDoc {
  /**
   * 名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * login ns key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  loginNsKey!: string;

  /**
   * login email domain
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  loginEmailDomain!: string;

  /**
   * ACL
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => Acl)
  @Prop({ type: AclSchema })
  acl?: Acl;

  /**
   * 企业全称
   */
  @IsOptional()
  @IsString()
  @Prop()
  fullName?: string;

  /**
   * 统一社会信用代码
   */
  @IsOptional()
  @IsString()
  @Prop()
  usciCode?: string;

  /**
   * 企业联系人/姓名
   */
  @IsOptional()
  @IsString()
  @Prop()
  contactName?: string;

  /**
   * 企业联系人/联系方式
   */
  @IsOptional()
  @IsString()
  @Prop()
  contactNum?: string;

  /**
   * 营业执照
   */
  @IsOptional()
  @IsString()
  @Prop()
  licensePic?: string;

  /**
   * 旺店通委外序列
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => SyncConfigWdtWeiWaiXuLie)
  @Prop({ type: SyncConfigWdtWeiWaiXuLieSchema })
  syncConfigWdtWeiWaiXuLie?: SyncConfigWdtWeiWaiXuLie;
}

export const PartnerSchema = helper(SchemaFactory.createForClass(PartnerDoc));
export class Partner extends IntersectionType(PartnerDoc, MongoEntity) {}
export type PartnerDocument = Partner & Document;
