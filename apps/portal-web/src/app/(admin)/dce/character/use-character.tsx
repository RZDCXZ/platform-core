"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type Character, type Tag, type TunedLLM } from "@/features/character";
import type { Label } from "@/features/label";
import type { Voice } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateCharacterAction } from "./action";
import { searchDceCharacterSchema } from "./schema";

import type { SearchDceCharacterSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  voices?: Voice[];
  tags?: Tag[];
  labels?: Label[];
  tunedLlms?: TunedLLM[];
  characters: Character[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  voices = [],
  tags = [],
  labels = [],
  tunedLlms = [],
  characters,
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || "base-info";
  const [character, setCharacter] = useState<Character | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<string | false>(false);
  const [toBeDeleteCharacter, setToBeDeleteCharacter] = useState<
    Character | undefined
  >();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfCharacter, setShelfCharacter] = useState<Character | undefined>();

  const toaster = useToast();

  const voiceOptions = useMemo(
    () =>
      voices.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [voices],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [tags],
  );

  const labelOptions = useMemo(
    () =>
      labels.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [labels],
  );

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [tunedLlms],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceCharacterSchemaType>({
    defaultValues: {
      voiceId: "",
      tunedLLMId: "",
      gender: "",
      tagIds: [],
      labelIds: [],
      name_like: "",
    },
    schema: searchDceCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const handleUpdateCharacter = async (
    characterId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      // 处理批量更新
      const updatePayload =
        columnId === "_batch"
          ? (value as Record<string, unknown>)
          : { [columnId]: value };

      const response = await updateCharacterAction(characterId, updatePayload);
      if (response.success) {
        toaster.success("角色列表更新成功");
      } else {
        toaster.error(response.message || "角色列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const showDeleteConfirm = (character?: Character) => {
    setToBeDeleteCharacter(character);
  };

  const handleShowShelfDrawer = (open: boolean, character?: Character) => {
    setShelfCharacter(character);
    setShowShelfDrawer(open);
  };

  return {
    ...searchList,
    total,
    voiceOptions,
    tagOptions,
    labelOptions,
    tunedLlmOptions,
    characters,
    character,
    setCharacter,
    openDrawer,
    setOpenDrawer,
    currentTab,
    handleUpdateCharacter,
    showDeleteConfirm,
    handleShowShelfDrawer,
    toBeDeleteCharacter,
    setToBeDeleteCharacter,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfCharacter,
  };
};

const [useCharacter, CharacterProvider] = createHookedContext(useHook);
export { CharacterProvider, useCharacter };
