import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsEmail, IsOptional } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema()
export class LeadsDoc {
  /**
   * 邮箱
   */
  @IsOptional()
  @IsEmail()
  @Prop()
  email?: string;
}

export const LeadsSchema = helper(SchemaFactory.createForClass(LeadsDoc));
export class Leads extends IntersectionType(LeadsDoc, MongoEntity) {}
export type LeadsDocument = Leads & Document;
