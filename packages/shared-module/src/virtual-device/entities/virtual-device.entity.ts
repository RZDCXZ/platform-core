import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { Gender } from "../../common/entities/enums";

@Schema()
export class VirtualDeviceBaseDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ index: true })
  @ApiProperty({
    type: String,
    description: "用户ID",
    required: true,
  })
  uid!: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户 scope",
    required: false,
  })
  userScope?: string;

  /**
   * 角色头像
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色头像",
    required: false,
  })
  avatar?: string;

  /**
   * 绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  @ApiProperty({
    type: Date,
    description: "绑定物理设备的时间",
    required: false,
  })
  bindAt?: Date;

  /**
   * 首次绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  @ApiProperty({
    type: Date,
    description: "首次绑定物理设备的时间",
    required: false,
  })
  firstBindAt?: Date;

  /**
   * 解绑物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  @ApiProperty({
    type: Date,
    description: "解绑物理设备的时间",
    required: false,
  })
  unbindAt?: Date;

  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色ID",
    required: false,
  })
  characterId?: string;

  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色性别",
    required: false,
    enum: Gender,
    enumName: "Gender",
  })
  gender?: Gender;

  /**
   * 名称，这里指角色名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "名称，这里指角色名称",
    required: false,
  })
  name?: string;

  /**
   * 角色额外提示词
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色额外提示词",
    required: false,
  })
  prompt?: string;

  /**
   * 角色背景故事
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色背景故事",
    required: false,
  })
  story?: string;

  /**
   * 角色声音ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "角色声音ID",
    required: false,
  })
  voiceId?: string;

  /**
   * aiot 的 gearId
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "aiot 的 gearId",
    required: false,
  })
  gearId?: string;

  /**
   * 设备sn
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "设备sn",
    required: false,
  })
  deviceSn?: string;

  /**
   * 最后一次使用时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  @ApiProperty({
    type: Date,
    description: "最后一次使用时间",
    required: false,
  })
  lastUsedAt?: Date;

  /**
   * 总聊天时长
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "总聊天时长",
    required: false,
    default: 0,
  })
  chatMilliSec?: number;

  /**
   * 总聊天次数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "总聊天次数",
    required: false,
    default: 0,
  })
  chatCount?: number;

  /**
   * 聊天主题 id
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "聊天主题 id",
    required: false,
  })
  chatTopicId?: string;

  /**
   * digital ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true, required: true })
  @ApiProperty({
    type: String,
    description: "digital ID",
    required: true,
  })
  digitalId!: string;

  /**
   * Pod ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "Pod ID",
    required: false,
  })
  podId?: string;

  /**
   * Podcast ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "Podcast ID",
    required: false,
  })
  podcastId?: string;

  /**
   * 播放列表 id
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "播放列表 id",
    required: false,
  })
  playlistId?: string;
}
