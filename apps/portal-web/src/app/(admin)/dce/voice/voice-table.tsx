"use client";

import { NakedCard } from "@/components/card-container";
import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { type Voice } from "@/features/voice";
import { stringToSortingState } from "@/helpers/search";

import { CreateVoiceModal } from "./ceate-voice";
import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";
import { VoiceTableToolbar } from "./voice-table-toolbar";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 历史遗留问题
export function VoiceTable({ columns }: { columns: ColumnDef<Voice, any>[] }) {
  const {
    voices,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
  } = useVoice();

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
          />
        </div>
      </NakedCard>
      <CreateVoiceModal />
      <DeleteVoiceModal />
    </>
  );
}
