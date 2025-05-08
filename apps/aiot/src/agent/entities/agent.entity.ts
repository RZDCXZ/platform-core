import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

@Schema()
export class AgentDoc extends MongoBaseDoc {
  /**
   * 设备所属 project id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId: string;

  /**
   * 设备 id
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  gearId?: string;

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;
}

export const AgentSchema = helper(SchemaFactory.createForClass(AgentDoc));
export class Agent extends IntersectionType(AgentDoc, MongoEntity) {}
export type AgentDocument = Agent & Document;

AgentSchema.index(
  {
    projectId: 1,
    gearId: 1,
  },
  {
    unique: true,
    partialFilterExpression: { gearId: { $exists: true } },
  },
);
