"use client";

import { ControlledDataTable } from "@/components/data-table";
import { cn } from "@/lib/utils";

import { usePartnerProfile } from "./use-partner-profile";
import { useUserColumns } from "./user-columns";
import { UserTableToolbar } from "./user-table-toolbar";

interface UserTableProps {
  className?: string;
}

function UserTable({ className }: UserTableProps) {
  const { users, handlePageChange, pageIndex, pageSize, total } =
    usePartnerProfile();

  const userColumns = useUserColumns();

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex-1 overflow-auto">
        <ControlledDataTable
          columns={userColumns}
          data={users}
          loading={false}
          onPageChange={handlePageChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          total={total}
          showPagination={false}
          toolbarComponent={UserTableToolbar}
        />
      </div>
    </div>
  );
}

export { UserTable };
