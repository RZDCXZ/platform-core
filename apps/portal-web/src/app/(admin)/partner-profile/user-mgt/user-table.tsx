"use client";

import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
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
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex-1 overflow-auto">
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
          tableScroll={false}
          showPagination={false}
          toolbarComponent={UserTableToolbar}
        />
      </div>
    </div>
  );
}

export { UserTable };
