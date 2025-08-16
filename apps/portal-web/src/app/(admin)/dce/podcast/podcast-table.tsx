"use client";

import { useMemo } from "react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { getPodcastColumns } from "./podcast-columns";
import { PodcastTableToolbar } from "./podcast-table-toolbar";
import { usePodcast } from "./use-podcast";

export function PodcastTable() {
  const {
    podcasts,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
    canDelete,
    canShelf,
    tunedLlmOptions,
    handleUpdate,
    handleDeletePodcast,
    handleShowShelfDrawer,
    currentTab,
  } = usePodcast();

  const columns = useMemo(
    () =>
      getPodcastColumns({
        tunedLlmOptions,
        handleUpdate,
        handleDeletePodcast,
        handleShowShelfDrawer,
        canEdit,
        canDelete,
        canShelf,
      }),
    [
      tunedLlmOptions,
      canEdit,
      canDelete,
      canShelf,
      handleUpdate,
      handleDeletePodcast,
      handleShowShelfDrawer,
    ],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible = column.meta?.tabs?.includes(currentTab) ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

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
    </>
  );
}
