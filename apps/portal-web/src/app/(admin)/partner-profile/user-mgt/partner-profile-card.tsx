"use client";

import { NamespaceTree } from "./namespace-tree";
import { UserTable } from "./user-table";

function PartnerProfileCard() {
  return (
    <div
      className="bg-card border-border flex size-full min-h-0 flex-col gap-0 rounded-lg border-[0.5px] shadow-card"
      data-cy="organization-table"
    >
      <div className="bg-card min-h-0 grow overflow-hidden">
        <div className="flex h-full items-start justify-start">
          <NamespaceTree className="border-border h-full w-[240px] shrink-0 overflow-auto border-r" />
          <UserTable className="min-w-[400px] grow" />
        </div>
      </div>
    </div>
  );
}

export { PartnerProfileCard };
