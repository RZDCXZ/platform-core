"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { DeletePodcastModal } from "./delete-podcast";
import { usePodcastColumns } from "./podcast-columns";
import { PodcastShelf } from "./podcast-shelf";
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
    deletingPodcast,
    setDeletingPodcast,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfPodcast,
  } = usePodcast();

  const { columns, columnVisibility } = usePodcastColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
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
        </div>
      </NakedCard>
      <DeletePodcastModal
        podcast={deletingPodcast}
        onClose={() => setDeletingPodcast(null)}
      />
      <PodcastShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        podcast={shelfPodcast}
      />
    </>
  );
}
