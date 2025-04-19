import { CharacterType, ListCharactersRequest, ListPresetPromptsRequest, ListTagsRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取角色列表
 * @param req 角色列表请求参数
 * @returns [state, listCharacters]
 */
export const useCharactersList = (req: ListCharactersRequest) => {
  const [state, listCharacters] = useQuery(pal.listCharacters, req);
  return [state, listCharacters] as const;
};

/**
 * 获取角色详情
 * @param req 角色详情请求参数
 * @returns [state, getCharacter]
 */
export const useCharacter = (characterId: string) => {
  const [state, getCharacter] = useQuery(pal.getCharacter, { characterId });
  return [state, getCharacter] as const;
};

export const useCharacterPresetPrompt = (presetPromptId: string) => {
  const [state, getPresetPrompt] = useQuery(pal.getPresetPrompt, { presetPromptId });
  return [state, getPresetPrompt] as const;
};

export const useTagsList = (req: ListTagsRequest) => {
  const [state, listTags] = useQuery(pal.listTags, req);
  return [state, listTags] as const;
};

export const useListPresetPrompts = (req: ListPresetPromptsRequest) => {
  const [state, listPresetPrompts] = useQuery(pal.listPresetPrompts, req);
  return [state, listPresetPrompts] as const;
};

/**
 * Api Error
 */
export const characterApiErrorMap: { [key: string]: { [key: string]: string } } = {};

/**
 * 角色类型
 */
export const characterTypeUiList = [
  { value: CharacterType.IP, text: '经典IP' },
  { value: CharacterType.PRESET, text: '预置角色' },
];
export const toCharacterTypeText = (type: CharacterType) =>
  characterTypeUiList.find((item) => item.value === type)?.text;
