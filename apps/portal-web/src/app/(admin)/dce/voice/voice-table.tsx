"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";
import { useVoiceColumns } from "./voice-columns";
import { VoiceShelf } from "./voice-shelf";
import { VoiceTableToolbar } from "./voice-table-toolbar";

export function VoiceTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    voices,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    toBeDeleteVoice,
    setToBeDeleteVoice,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfVoice,
  } = useVoice();

  const { columns, columnVisibility } = useVoiceColumns();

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
      <DeleteVoiceModal
        voice={toBeDeleteVoice}
        onClose={() => setToBeDeleteVoice(undefined)}
      />
      <VoiceShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        voice={shelfVoice}
      />
    </>
  );
}
