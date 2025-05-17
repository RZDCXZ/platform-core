"use client";

import { useMemo } from "react";

import { CharacterTable } from "@/app/(admin)/dce/character/character-table";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getBaseInfoColumns } from "./base-info-columns";

export function BaseInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tagOptions,
    seriesOptions,
    genderOptions,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getBaseInfoColumns({
        handleUpdate: handleUpdateCharacter,
        tagOptions,
        canDelete,
        onDelete: showDeleteConfirm,
        seriesOptions,
        genderOptions,
      }),
    [
      canDelete,
      handleUpdateCharacter,
      seriesOptions,
      showDeleteConfirm,
      tagOptions,
      genderOptions,
    ],
  );

  return <CharacterTable columns={columns} />;
}
