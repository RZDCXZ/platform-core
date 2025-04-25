"use client";

import { useMemo } from "react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { CharacterTable } from "../character-table";
import { getTriggerInfoColumns } from "./trigger-info-columns";

export function TriggerInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tagOptions,
    setCharacter,
    setOpenDrawer,
  } = useCharacter();

  const columns = useMemo(() => {
    return getTriggerInfoColumns({
      handleUpdate: handleUpdateCharacter,
      canDelete,
      onDelete: showDeleteConfirm,
      setCharacter,
      setOpenDrawer,
    });
  }, [canDelete, handleUpdateCharacter, showDeleteConfirm, tagOptions]);

  return <CharacterTable columns={columns} />;
}
