import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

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
   * 设备系列
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @Prop()
  deviceSeries?: number[];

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
}

export const PartnerSchema = helper(SchemaFactory.createForClass(PartnerDoc));
export class Partner extends IntersectionType(PartnerDoc, MongoEntity) {}
export type PartnerDocument = Partner & Document;
