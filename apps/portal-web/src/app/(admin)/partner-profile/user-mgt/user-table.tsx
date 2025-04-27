"use client";

import { Button } from "@repo/ui/button";
import { ControlledDataTable } from "@repo/ui/data-table";
import { cn } from "@repo/ui/helpers";
import { Plus } from "@repo/ui/icons";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { routes } from "@/lib/route";

import { usePartnerProfile } from "./use-partner-profile";
import { getUserColumns } from "./user-columns";

interface UserTableProps {
  className?: string;
}

function UserTable({ className }: UserTableProps) {
  const {
    users,
    showDeleteUserConfirmation,
    selectedNamespace,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePartnerProfile();

  const userColumns = getUserColumns({
    onDelete: showDeleteUserConfirmation,
  });

  return (
    <div className={cn("min-w-0 flex flex-col h-full space-y-2", className)}>
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="inline-flex items-center gap-3">
          <h2 className="text-lg font-semibold truncate">
            {selectedNamespace?.name}
          </h2>
        </div>
        <div className="inline-flex items-center gap-3 flex-shrink-0">
          <PermissionGuard
            requiredPermissions={
              routes.apps.partnerProfile.user.create.permissions
            }
          >
            <Link
              aria-label="Create partner link"
              href={`${routes.apps.partnerProfile.user.create.path}?ns=${selectedNamespace?.ns}`}
            >
              <Button
                className="hidden md:flex"
                color="primary"
                data-cy="create-user"
                size="sm"
              >
                <Plus size={16} />
                <span>新建用户</span>
              </Button>
            </Link>
          </PermissionGuard>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ControlledDataTable
          columns={userColumns}
          data={users}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
        />
      </div>
    </div>
  );
}

export { UserTable };
