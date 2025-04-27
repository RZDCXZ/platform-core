import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class ProjectDoc {
  /**
   * 项目名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 唯一 key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;

  /**
   * 唯一 shortId
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  shortId: string;

  /**
   * 项目描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  desc?: string;

  /**
   * 项目拥有者 id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  owner: string;

  /**
   * 项目协作者 ids
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  collaborators?: string[];

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;
}

export const ProjectSchema = helper(SchemaFactory.createForClass(ProjectDoc));
export class Project extends IntersectionType(ProjectDoc, MongoEntity) {}
export type ProjectDocument = Project & Document;
