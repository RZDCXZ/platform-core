import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

/**
 * 固件
 */
@Schema()
export class FirmwareDoc extends MongoBaseDoc {
  /**
   * 构建源 示例:h200-s3
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  @ApiProperty({
    description: "构建源 示例:h200-s3",
    type: String,
  })
  depot: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "描述",
    type: String,
  })
  description?: string;

  /**
   * 版本 示例:296_zh
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "版本 示例:296_zh",
    type: String,
  })
  version: string;

  /**
   * 图片 MD5
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "图片 MD5",
    type: String,
  })
  imageMD5: string;

  /**
   * 数据文件 MD5
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "数据文件 MD5",
    type: String,
  })
  dataFileMD5: string;

  /**
   * 图片地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "图片地址",
    type: String,
  })
  imageUrl: string;

  /**
   * 数据文件地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "数据文件地址",
    type: String,
  })
  dataFileUrl: string;
}

export const FirmwareSchema = helper(SchemaFactory.createForClass(FirmwareDoc));

export class Firmware extends IntersectionType(FirmwareDoc, MongoEntity) {}

export type FirmwareDocument = Firmware & Document;
