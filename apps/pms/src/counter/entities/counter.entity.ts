import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema()
export class CounterDoc {
  /**
   * 计数器名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  name: string;

  /**
   * 计数值
   */
  @IsNotEmpty()
  @IsInt()
  @Prop()
  count: number;
}

export const CounterSchema = helper(SchemaFactory.createForClass(CounterDoc));
export class Counter extends IntersectionType(CounterDoc, MongoEntity) {}
export type CounterDocument = Counter & Document;
