import { toLabel } from "../label";

import type { Character, Gender, Tag, TunedLLM } from "./types";
import type {
  Character as BaseCharacter,
  Tag as BaseTag,
  TunedLLM as BaseTunedLLM,
  CharacterType,
} from "@haivivi/pal-sdk-ts-fetch";

const genderName: Record<Gender, string> = {
  FEMALE: "Girl",
  MALE: "Boy",
  UNKNOWN: "Unknown",
};

const typeName: Record<CharacterType, string> = {
  IP: "经典IP",
  PRESET: "预置角色",
};

export const toGenderName = (gender: Gender) => genderName[gender];

export const toTypeName = (type: CharacterType) => typeName[type];

export function toTag(tag: BaseTag): Tag {
  return {
    id: tag.id,
    name: tag.name,
    color: tag.color,
    createAt: tag.createAt,
    updateAt: tag.updateAt,
    createBy: tag.createBy,
    updateBy: tag.updateBy,
  };
}

export function toTunedLLM(tunedLLM: BaseTunedLLM): TunedLLM {
  return {
    secrets: tunedLLM.secrets,
    name: tunedLLM.name,
    key: tunedLLM.key,
    llm: tunedLLM.llm,
    driver: tunedLLM.driver,
    parameter: tunedLLM.parameter,
    id: tunedLLM.id,
    createAt: tunedLLM.createAt,
    updateAt: tunedLLM.updateAt,
    createBy: tunedLLM.createBy,
    updateBy: tunedLLM.updateBy,
  };
}

export function toCharacter(character: BaseCharacter): Character {
  return {
    type: character.type,
    gender: character.gender,
    age: character.age,
    animator: character.animator,
    avatar: character.avatar,
    bgColor: character.bgColor,
    designer: character.designer,
    deviceNum: character.deviceNum,
    intro: character.intro,
    name: character.name,
    parameter: character.parameter,
    portraitPhotoUrl: character.portraitPhotoUrl,
    prompt: character.prompt,
    characterPrompts: character.characterPrompts,
    story: character.story,
    tags: character.tags?.map(toTag),
    labels: character.labels?.map(toLabel),
    tunedLLM: character.tunedLLM,
    tunedLLMIdBackup: character.tunedLLMIdBackup,
    voice: character.voice,
    displayOrder: character.displayOrder,
    series: character.series,
    keywords: character.keywords,
    mediaAssets: character.mediaAssets,
    layout: character.layout,
    ageString: character.ageString,
    genderString: character.genderString,
    triggerCount: character.triggerCount,
    figurineCount: character.figurineCount,
    id: character.id,
    createAt: character.createAt,
    updateAt: character.updateAt,
    createBy: character.createBy,
    updateBy: character.updateBy,
  };
}

export const genderOptions = [
  {
    label: toGenderName("FEMALE"),
    value: "FEMALE",
  },
  {
    label: toGenderName("MALE"),
    value: "MALE",
  },
  {
    label: toGenderName("UNKNOWN"),
    value: "UNKNOWN",
  },
];

export const typeOptions = [
  {
    label: toTypeName("IP"),
    value: "IP",
  },
  {
    label: toTypeName("PRESET"),
    value: "PRESET",
  },
];
