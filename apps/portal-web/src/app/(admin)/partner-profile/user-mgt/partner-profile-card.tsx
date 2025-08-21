"use client";

import { NakedCard } from "@/components/card-container";

import { NamespaceTree } from "./namespace-tree";
import { UserTable } from "./user-table";

function PartnerProfileCard() {
  return (
    <NakedCard
      className="bg-card min-h-0 flex-1 rounded-lg"
      data-cy="organization-table"
    >
      <div className="flex h-full items-start justify-start">
        <NamespaceTree className="border-border h-full w-[240px] shrink-0 overflow-auto border-r" />
        <UserTable className="min-w-[400px] grow" />
      </div>
    </NakedCard>
  );
}

export { PartnerProfileCard };
