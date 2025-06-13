"use client";

import { type Table } from "@tanstack/react-table";

import { type Partner } from "@/features/partner";

interface PartnerTopicTableToolbarProps {
  table?: Table<Partner>;
  pagination?: React.ReactNode;
}

export function PartnerTopicTableToolbar({
  pagination,
}: PartnerTopicTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
