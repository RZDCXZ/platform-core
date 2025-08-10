"use client";

import { DataTable } from "@/components/data-table-v2";
import { cn } from "@/lib/utils";

import { usePartnerProfile } from "./use-partner-profile";
import { getUserColumns } from "./user-columns";
import { UserTableToolbar } from "./user-table-toolbar";

interface UserTableProps {
  className?: string;
}

function UserTable({ className }: UserTableProps) {
  const {
    users,
    showDeleteUserConfirmation,
    handlePageChange,
    pageIndex,
    pageSize,
    total,
  } = usePartnerProfile();

  const userColumns = getUserColumns({
    onDelete: showDeleteUserConfirmation,
  });

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex-1 overflow-auto">
        <DataTable
          columns={userColumns}
          data={users}
          loading={false}
          onPageChange={handlePageChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          total={total}
          showPagination={true}
          toolbarComponent={UserTableToolbar}
        />
      </div>
    </div>
  );
}

export { UserTable };
