"use client";

import { useMemo } from "react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getTechInfoColumns } from "./tech-info-columns";
import { CharacterTable } from "../character-table";

export function TechInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tunedLlmOptions,
    tagOptions,
    voiceOptions,
  } = useCharacter();

  const columns = useMemo(() => {
    return getTechInfoColumns({
      handleUpdate: handleUpdateCharacter,
      canDelete,
      onDelete: showDeleteConfirm,
      tunedLlmOptions,
      voiceOptions,
    });
  }, [
    canDelete,
    handleUpdateCharacter,
    showDeleteConfirm,
    tagOptions,
    tunedLlmOptions,
    voiceOptions,
  ]);

  return (<CharacterTable columns={columns} />);
}
