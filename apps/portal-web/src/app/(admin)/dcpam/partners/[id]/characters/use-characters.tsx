"use client";

import { useState } from "react";

import type { CharacterWithResourcePolicy } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchCharacterSchema,
  type SearchCharacterSchemaType,
} from "./schema";

interface HookProp {
  characters: CharacterWithResourcePolicy[];
  scope: string;
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  scope,
  partnerId,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithResourcePolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);

  const [showShelfDialog, setShowShelfDialog] = useState(false);
  const [showBatchShelfDialog, setShowBatchShelfDialog] = useState(false);
  const [shelfCharacter, setShelfCharacter] =
    useState<CharacterWithResourcePolicy>();
  const [operationType, setOperationType] = useState<ShelfStatus>();

  const showResourcePolicyOperation = (
    character?: CharacterWithResourcePolicy,
  ) => {
    if (character) {
      setShelfCharacter(character);
      const type = character.resourcePolicy
        ? ShelfStatus.UNLIST
        : ShelfStatus.LIST;
      setOperationType(type);
      setShowShelfDialog(true);
    } else {
      setShowShelfDialog(false);
      setShelfCharacter(undefined);
      setOperationType(undefined);
    }
  };

  const showAllResourcePolicyOperation = (operation: ShelfStatus) => {
    setOperationType(operation);
    setShowBatchShelfDialog(true);
  };

  const searchList = useSearchList<SearchCharacterSchemaType>({
    defaultValues: {
      id: "",
      name_like: "",
      tagIds: [],
      tunedLLMId: "",
      status: undefined,
    },
    schema: searchCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const closeBatchOperation = () => {
    setShowBatchShelfDialog(false);
    setOperationType(undefined);
  };

  return {
    ...searchList,
    scope,
    partnerId,
    characters,
    total,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    setCharacterInfo,
    showResourcePolicyOperation,
    showAllResourcePolicyOperation,
    closeBatchOperation,
    operationType,
    setOperationType,
    showShelfDialog,
    setShowShelfDialog,
    shelfCharacter,
    setShelfCharacter,
    showBatchShelfDialog,
    setShowBatchShelfDialog,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { CharactersProvider, useCharacters };
