"use client";

import { ControlledDataTable } from "@/components/data-table";

import { usePartnerProfile } from "./use-partner-profile";
import { useUserColumns } from "./user-columns";
import { UserTableToolbar } from "./user-table-toolbar";

function UserTable() {
  const { users, handlePageChange, pageIndex, pageSize, total } =
    usePartnerProfile();

  const userColumns = useUserColumns();

  return (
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
  );
}

export { UserTable };
