"use server";

import { pal } from "src/lib/sdk";

import { IResponsePaginated } from "@/types/actions";

import { toPresetPrompt } from "./dto";
import {
  CreatePresetPromptDto,
  ListPresetPromptQuery,
  PresetPrompt,
  UpdatePresetPromptDto,
} from "./type";

export async function listPresetPrompts(
  query: ListPresetPromptQuery = {},
): Promise<IResponsePaginated<PresetPrompt>> {
  const { limit, offset, sort, count, ...rest } = query;
  const res = await pal.listPresetPrompts({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toPresetPrompt),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createPresetPrompt(dto: CreatePresetPromptDto): Promise<PresetPrompt> {
  const res = await pal.createPresetPrompt({
    body: dto,
  });
  return toPresetPrompt(res.data);
}

export async function deletePresetPrompt(id: string): Promise<void> {
  await pal.deletePresetPrompt({
    path: {
      presetPromptId: id,
    },
  });
}

export async function updatePresetPrompt(
  id: string,
  data: UpdatePresetPromptDto,
): Promise<PresetPrompt> {
  const res = await pal.updatePresetPrompt({
    path: {
      presetPromptId: id,
    },
    body: data,
  });
  return toPresetPrompt(res.data);
}
