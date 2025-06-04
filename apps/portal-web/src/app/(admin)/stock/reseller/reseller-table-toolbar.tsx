"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Reseller } from "@/features/reseller";
import { routes } from "@/lib/route";

interface ResellerTopicTableToolbarProps {
  table?: Table<Reseller>;
  pagination?: React.ReactNode;
}

export function ResellerTopicTableToolbar({
  pagination,
}: ResellerTopicTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard
        requiredPermissions={routes.apps.resource.create.permissions}
      >
        <div className="inline-flex items-center gap-3">
          <Link
            aria-label="Create Reseller link"
            href={routes.apps.stock.reseller.create.path}
          >
            <Button className="hidden md:flex" variant="outline" size="sm">
              <Plus size={16} />
              新建经销商
            </Button>
          </Link>
        </div>
        <div className="ml-auto">{pagination}</div>
      </PermissionGuard>
    </div>
  );
}
