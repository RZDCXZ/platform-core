import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export enum ScopeLevel {
  USER_SCOPE = "USER_SCOPE",
  USER = "USER",
  VIRTUAL_DEVICE = "VIRTUAL_DEVICE",
  DEVICE_SERIES_CODE = "DEVICE_SERIES_CODE",
  DEVICE = "DEVICE",
  CHARACTER = "CHARACTER",
  ALBUM = "ALBUM",
}

export const ScopeLevelText = {
  [ScopeLevel.USER_SCOPE]: "User Scope",
  [ScopeLevel.USER]: "用户",
  [ScopeLevel.VIRTUAL_DEVICE]: "虚拟设备",
  [ScopeLevel.DEVICE]: "设备",
  [ScopeLevel.DEVICE_SERIES_CODE]: "设备系列",
  [ScopeLevel.CHARACTER]: "角色",
  [ScopeLevel.ALBUM]: "专辑",
};

// 角色/声音
export enum ResourceType {
  CHARACTER = "CHARACTER",
  VOICE = "VOICE",
  CHAT_TOPIC = "CHAT_TOPIC",
  CHARACTER_FIGURINE = "CHARACTER_FIGURINE",
  PODCAST = "PODCAST",
  AUDIO_TRACK = "AUDIO_TRACK",
  ALBUM = "ALBUM",
}

export const ResourceTypeText = {
  [ResourceType.CHARACTER]: "角色",
  [ResourceType.VOICE]: "声音",
  [ResourceType.CHAT_TOPIC]: "聊天主题",
  [ResourceType.CHARACTER_FIGURINE]: "小塑像角色",
  [ResourceType.PODCAST]: "播客",
  [ResourceType.AUDIO_TRACK]: "歌曲",
  [ResourceType.ALBUM]: "专辑",
};

@Schema()
@SortFields(["displayOrder"])
export class AccessPolicyDoc {
  /**
   * 显示名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  displayName: string;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 范围层级
   */
  @IsNotEmpty()
  @IsEnum(ScopeLevel)
  @ApiProperty({
    enum: ScopeLevel,
    enumName: "ScopeLevel",
  })
  @Prop()
  scopeLevel: ScopeLevel;

  /**
   * 范围
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  scope: string;

  /**
   * 资源类型
   */
  @IsNotEmpty()
  @IsEnum(ResourceType)
  @ApiProperty({
    enum: ResourceType,
    enumName: "ResourceType",
  })
  @Prop()
  resourceType: ResourceType;

  /**
   * 资源
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  resource: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  displayOrder: number;

  /**
   * 筛选参数
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  filters?: string[];

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  discription?: string;

  /**
   * 缩略图
   */
  @IsOptional()
  @IsString()
  @Prop()
  thumbnail?: string;
}

export const AccessPolicySchema = helper(
  SchemaFactory.createForClass(AccessPolicyDoc),
);
export class AccessPolicy extends IntersectionType(
  AccessPolicyDoc,
  MongoEntity,
) {}
export type AccessPolicyDocument = AccessPolicyDoc & Document;

AccessPolicySchema.index(
  {
    scopeLevel: 1,
    scope: 1,
    resourceType: 1,
    resource: 1,
  },
  {
    unique: true,
  },
);
