"use client";

import { type Table } from "@tanstack/react-table";

import { ResourcePolicy } from "@/features/resource-policy";

interface ResourcePolicyTableToolbarProps {
  table?: Table<ResourcePolicy>;
  pagination?: React.ReactNode;
}

export function ResourcePolicyTableToolbar({ pagination }: ResourcePolicyTableToolbarProps) {
  return (
    <div className="bg-card border-border flex flex-none justify-start border-b p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
