import {
  getPresetPrompt,
  listPresetPrompts,
  ListPresetPromptsData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListPresetPromptQuery } from "./dto/list-preset-prompt.dto";
import { PalAppPresetPrompt } from "./entities/preset-prompt.entity";

export type ListPresetPromptResult = {
  list: PalAppPresetPrompt[];
  count?: number;
};

@Injectable()
export class PresetPromptService {
  async list(
    query: PalAppListPresetPromptQuery,
  ): Promise<ListPresetPromptResult> {
    const res = await listPresetPrompts({
      query,
    } as ListPresetPromptsData);
    const list = res.data.map((presetPrompt) =>
      PalAppPresetPrompt.transToInstance(presetPrompt),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async get(id: string): Promise<PalAppPresetPrompt> {
    const res = await getPresetPrompt({
      path: {
        presetPromptId: id,
      },
    });
    return PalAppPresetPrompt.transToInstance(res.data);
  }
}
