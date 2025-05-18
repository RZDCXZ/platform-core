"use client";

import { Plus } from "@repo/ui/icons";

import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type Voice } from "@/features/voice";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CreateVoiceModal } from "./ceate-voice";
import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";
import { VoiceTab } from "./voice-tab";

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
      <Card className="flex grow flex-col overflow-hidden">
        <CardContent className="h-full !pb-0">
          <div className="flex flex-none items-center justify-between">
            <VoiceTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline !outline-none"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                variant="link"
              >
                <Plus size={16} />
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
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
        </CardContent>
      </Card>
      <CreateVoiceModal />
      <DeleteVoiceModal />
    </>
  );
}
