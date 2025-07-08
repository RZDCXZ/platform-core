"use client";

import { useMemo } from "react";

import { CharacterTable } from "@/app/(admin)/dce/character/character-table";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getBaseInfoColumns } from "./base-info-columns";

export function BaseInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    canEdit,
    handleUpdateCharacter,
    tagOptions,
    seriesOptions,
    genderOptions,
    typeOptions,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getBaseInfoColumns({
        handleUpdate: handleUpdateCharacter,
        tagOptions,
        canDelete,
        canEdit,
        onDelete: showDeleteConfirm,
        seriesOptions,
        genderOptions,
        typeOptions,
      }),
    [
      canDelete,
      canEdit,
      handleUpdateCharacter,
      seriesOptions,
      showDeleteConfirm,
      tagOptions,
      genderOptions,
      typeOptions,
    ],
  );

  return <CharacterTable columns={columns} />;
}
