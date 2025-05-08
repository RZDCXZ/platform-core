"use client";

import { useMemo } from "react";

import { CharacterTable } from "@/app/(admin)/dce/character/character-table";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getTriggerInfoColumns } from "./trigger-info-columns";

export function TriggerInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    setCharacter,
    setOpenDrawer,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getTriggerInfoColumns({
        handleUpdate: handleUpdateCharacter,
        canDelete,
        onDelete: showDeleteConfirm,
        setCharacter,
        setOpenDrawer,
      }),
    [
      canDelete,
      handleUpdateCharacter,
      setCharacter,
      setOpenDrawer,
      showDeleteConfirm,
    ],
  );

  return <CharacterTable columns={columns} />;
}
