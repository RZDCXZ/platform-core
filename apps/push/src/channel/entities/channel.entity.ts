import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MessageChannel } from "src/message/entities/message.entity";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";

export enum ChannelStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

@Schema({ collection: "push_channels" })
export class ChannelDoc extends MongoBaseDoc {
  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Project",
    autopopulate: true,
  })
  project!: Project;

  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsEnum(MessageChannel)
  @ApiProperty({
    enum: MessageChannel,
    enumName: "MessageChannel",
  })
  @Prop()
  type!: MessageChannel;

  /**
   * 渠道名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 提供商ID，顺序即优先级
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Provider.name,
        autopopulate: true,
      },
    ],
  })
  providers!: Provider[];

  /**
   * 渠道状态
   */
  @IsNotEmpty()
  @IsEnum(ChannelStatus)
  @ApiProperty({
    enum: ChannelStatus,
    enumName: "ChannelStatus",
  })
  @Prop()
  status!: ChannelStatus;

  /**
   * 渠道状态描述信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  statusMessage?: string;
}

export const ChannelSchema = helper(SchemaFactory.createForClass(ChannelDoc));

export class Channel extends IntersectionType(ChannelDoc, MongoEntity) {}
export type ChannelDocument = Channel & Document;

ChannelSchema.index(
  {
    projectId: 1,
    name: 1,
  },
  { unique: true },
);

ChannelSchema.plugin(autopopulate);
