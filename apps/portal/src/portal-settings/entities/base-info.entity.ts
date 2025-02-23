import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema()
export class PortalBaseInfoDoc {
  /**
   * Logo
   */
  @IsOptional()
  @IsString()
  @Prop()
  logo?: string;

  /**
   * 联系电话
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  contactNum!: string;

  /**
   * 欢迎语
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  welcomeMessage!: string;
}
export const PortalBaseInfoSchema = helper(
  SchemaFactory.createForClass(PortalBaseInfoDoc),
);
export class PortalBaseInfo extends IntersectionType(
  PortalBaseInfoDoc,
  MongoEntity,
) {}
export type PortalBaseInfoDocument = PortalBaseInfo & Document;
