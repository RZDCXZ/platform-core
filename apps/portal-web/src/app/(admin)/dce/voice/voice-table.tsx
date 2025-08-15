"use client";

import { useMemo } from "react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { CreateVoiceModal } from "./ceate-voice";
import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";
import { getVoiceColumns } from "./voice-columns";
import { VoiceShelf } from "./voice-shelf";
import { VoiceTableToolbar } from "./voice-table-toolbar";

export function VoiceTable({ currentTab }: { currentTab: string }) {
  const {
    voices,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
    canView,
    handleUpdateVoice,
    ttsModelOptions,
    canDelete,
    showDeleteConfirm,
    handleShowShelfDrawer,
    canShelf,
  } = useVoice();

  const columns = useMemo(
    () =>
      getVoiceColumns({
        handleUpdate: handleUpdateVoice,
        onDelete: showDeleteConfirm,
        canDelete,
        ttsModelOptions,
        handleShowShelfDrawer,
        canShelf,
        canView,
      }),
    [
      handleUpdateVoice,
      showDeleteConfirm,
      canDelete,
      ttsModelOptions,
      handleShowShelfDrawer,
      canShelf,
      canView,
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
            data={voices}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={VoiceTableToolbar}
            columnVisibility={columnVisibility}
          />
        </div>
      </NakedCard>
      <CreateVoiceModal />
      <DeleteVoiceModal />
      <VoiceShelf />
    </>
  );
}
