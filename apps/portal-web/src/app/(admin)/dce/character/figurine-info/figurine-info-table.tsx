"use client";

import { useMemo } from "react";

import { CharacterTable } from "@/app/(admin)/dce/character/character-table";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getFigurineInfoColumns } from "./figurine-info-columns";

export function FigurineInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    setCharacter,
    setOpenDrawer,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getFigurineInfoColumns({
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
