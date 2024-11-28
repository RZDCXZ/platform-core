import {
  ListPresetPromptsRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListPresetPromptQuery } from './dto/list-preset-prompt.dto';
import { PalAppPresetPrompt } from './entities/preset-prompt.entity';

export type ListPresetPromptResult = {
  list: PalAppPresetPrompt[];
  count: number;
};

@Injectable()
export class PresetPromptService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(
    query: PalAppListPresetPromptQuery,
  ): Promise<ListPresetPromptResult> {
    const { createdAt, ...rest } = query;
    const res = await this.palClient.listPresetPrompts({
      ...rest,
      ...(createdAt && { createdAt: createdAt.toISOString() }),
    } as ListPresetPromptsRequest);
    const list = res.data.map((presetPrompt) =>
      PalAppPresetPrompt.transToInstance(presetPrompt),
    );
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppPresetPrompt> {
    const res = await this.palClient.getPresetPrompt({
      presetPromptId: id,
    });
    return PalAppPresetPrompt.transToInstance(res.data);
  }
}
