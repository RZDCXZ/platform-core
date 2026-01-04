"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { usePodcastColumns } from "./podcast-columns";
import { PodcastTableToolbar } from "./podcast-table-toolbar";
import { usePodcast } from "./use-podcast";

export function PodcastTable() {
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    podcasts,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = usePodcast();

  const { columns, columnVisibility } = usePodcastColumns();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={podcasts}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          tableScroll={false}
          total={total}
          context={{ disableEdit: !canEdit }}
          showPagination={false}
          toolbarComponent={PodcastTableToolbar}
          columnVisibility={columnVisibility}
        />
      </TableCard>
    </>
  );
}
