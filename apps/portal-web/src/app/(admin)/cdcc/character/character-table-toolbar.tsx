"use client";

import { type Table } from "@tanstack/react-table";

import { type Character } from "@/features/character";

interface CharacterTableToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}

export function CharacterTableToolbar({
  pagination,
}: CharacterTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
