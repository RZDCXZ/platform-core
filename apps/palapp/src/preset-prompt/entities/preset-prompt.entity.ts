import { PresetPrompt } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { PresetPromptBaseDoc } from "@repo/shared-module/preset-prompt/entities/preset-prompt.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";

import { MongoEntity } from "src/mongo";

export class PalAppPresetPromptDoc extends PresetPromptBaseDoc {}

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
