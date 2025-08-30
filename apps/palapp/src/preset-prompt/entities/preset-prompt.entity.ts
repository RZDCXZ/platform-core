import { PresetPrompt } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@SortFields(["displayOrder"])
export class PalAppPresetPromptDoc {
  /**
   * 提示词标题
   */
  @IsNotEmpty()
  @IsString()
  title: string;

  /**
   * 提示词内容
   */
  @IsNotEmpty()
  @IsString()
  prompt: string;

  /**
   * 提示词图标
   */
  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder?: number;
}

export class PalAppPresetPrompt extends IntersectionType(
  PalAppPresetPromptDoc,
  MongoEntity,
) {
  static transToInstance(presetPrompt: PresetPrompt) {
    if (!presetPrompt) return null;
    const palappPresetPrompt = new PalAppPresetPrompt();
    palappPresetPrompt.createAt = presetPrompt.createAt;
    palappPresetPrompt.createBy = presetPrompt.createBy;
    palappPresetPrompt.displayOrder = presetPrompt.displayOrder;
    palappPresetPrompt.icon = presetPrompt.icon;
    palappPresetPrompt.id = presetPrompt.id;
    palappPresetPrompt.prompt = presetPrompt.prompt;
    palappPresetPrompt.title = presetPrompt.title;
    palappPresetPrompt.updateAt = presetPrompt.updateAt;
    palappPresetPrompt.updateBy = presetPrompt.updateBy;
    return removeUndefinedProperties(palappPresetPrompt);
  }
}
