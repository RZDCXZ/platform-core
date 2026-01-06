import { PresetPrompt } from "./type";

import type { PresetPrompt as BasePresetPrompt } from "@haivivi/pal-sdk-ts-fetch";

export function toPresetPrompt(presetPrompt: BasePresetPrompt): PresetPrompt {
  return {
    createBy: presetPrompt.createBy,
    updateBy: presetPrompt.updateBy,
    title: presetPrompt.title,
    prompt: presetPrompt.prompt,
    icon: presetPrompt.icon,
    displayOrder: presetPrompt.displayOrder,
    id: presetPrompt.id,
    createAt: presetPrompt.createAt,
    updateAt: presetPrompt.updateAt,
  };
}
