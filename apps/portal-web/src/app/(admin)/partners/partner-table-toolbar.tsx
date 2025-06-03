import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Partner } from "@/features/partner";
import { routes } from "@/lib/route";

interface PartnerTableToolbarProps {
  table?: Table<Partner>;
  pagination?: React.ReactNode;
}

export function PartnerTableToolbar({ pagination }: PartnerTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <PermissionGuard
        requiredPermissions={routes.apps.partner.create.permissions}
      >
        <div className="inline-flex items-center gap-3">
          <Link
            aria-label="Create partner link"
            href={routes.apps.partner.create.path}
          >
            <Button className="rounded-lg" variant="outline" size="sm">
              <Plus size={16} />
              <span className="text-xs">新建合作伙伴</span>
            </Button>
          </Link>
        </div>
      </PermissionGuard>
      {pagination}
    </div>
  );
}
