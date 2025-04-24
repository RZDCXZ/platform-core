"use client";

import { useMemo } from "react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { getTriggerInfoColumns } from "./trigger-info-columns";
import { CharacterTable } from "../character-table";

export function TriggerInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tagOptions,
  } = useCharacter();

  const columns = useMemo(() => {
    return getTriggerInfoColumns({
      handleUpdate: handleUpdateCharacter,
      canDelete,
      onDelete: showDeleteConfirm,
    });
  }, [canDelete, handleUpdateCharacter, showDeleteConfirm, tagOptions]);

  return (
    <CharacterTable columns={columns} />
  );
}
