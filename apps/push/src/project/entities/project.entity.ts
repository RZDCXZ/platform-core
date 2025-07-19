import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

export enum ProjectStatus {
  ENABLED = "ENABLED", // 启用状态
  DISABLED = "DISABLED", // 禁用状态
}

@Schema({ collection: "push_projects" })
export class ProjectDoc extends MongoBaseDoc {
  /**
   * 对外的项目唯一标识 (唯一)
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  key!: string;

  /**
   * 项目名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 项目描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 项目图标
   */
  @IsOptional()
  @IsString()
  @Prop()
  icon?: string;

  /**
   * bundle ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  bundleId?: string;

  /**
   * 项目状态
   */
  @IsNotEmpty()
  @IsEnum(ProjectStatus)
  @ApiProperty({
    enum: ProjectStatus,
    enumName: "ProjectStatus",
  })
  @Prop()
  status!: ProjectStatus;
}

export const ProjectSchema = helper(SchemaFactory.createForClass(ProjectDoc));

export class Project extends IntersectionType(ProjectDoc, MongoEntity) {}
export type ProjectDocument = Project & Document;

ProjectSchema.index(
  {
    key: 1,
  },
  { unique: true },
);
