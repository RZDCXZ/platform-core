"use client";

import { useMemo } from "react";

import { CharacterTable } from "@/app/(admin)/dce/character/character-table";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getTechInfoColumns } from "./tech-info-columns";

export function TechInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tunedLlmOptions,
    voiceOptions,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getTechInfoColumns({
        handleUpdate: handleUpdateCharacter,
        canDelete,
        onDelete: showDeleteConfirm,
        tunedLlmOptions,
        voiceOptions,
      }),
    [
      canDelete,
      handleUpdateCharacter,
      showDeleteConfirm,
      tunedLlmOptions,
      voiceOptions,
    ],
  );

  return <CharacterTable columns={columns} />;
}
