"use client";

import { useMemo } from "react";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getBaseInfoColumns } from "./base-info-columns";
import { CharacterTable } from "../character-table";

export function BaseInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tunedLlmOptions,
    tagOptions,
    seriesOptions,
    voiceOptions,
    genderOptions,
  } = useCharacter();

  const columns = useMemo(() => {
    return getBaseInfoColumns({
      handleUpdate: handleUpdateCharacter,
      tagOptions,
      canDelete,
      onDelete: showDeleteConfirm,
      seriesOptions,
      genderOptions,
    });
  }, [
    canDelete,
    handleUpdateCharacter,
    seriesOptions,
    showDeleteConfirm,
    tagOptions,
    tunedLlmOptions,
    voiceOptions,
    genderOptions,
  ]);

  return (<CharacterTable columns={columns} />);
}
