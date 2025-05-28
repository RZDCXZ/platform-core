"use client";

import { Plus } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Voice } from "@/features/voice";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CreateVoiceModal } from "./ceate-voice";
import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";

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
    setShowCreateModal,
    canEdit,
  } = useVoice();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
          <PermissionGuard requiredPermissions={[permissions.dce.create]}>
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              data-cy="voice-add"
              onClick={() => {
                setShowCreateModal(true);
              }}
              variant="outline"
            >
              <Plus size={16} />
              新增声音
            </Button>
          </PermissionGuard>
        </div>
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
          />
        </div>
      </NakedCard>
      <CreateVoiceModal />
      <DeleteVoiceModal />
    </>
  );
}
