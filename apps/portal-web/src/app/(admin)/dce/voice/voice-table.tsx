"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ColumnDef, ControlledDataTable } from "@repo/ui/data-table";
import { Plus } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";
import { Voice } from "@/features/voice";
import { useVoice } from "./use-voice";
import { CreateVoiceModal } from "./ceate-voice";
import { DeleteVoiceModal } from "./delete-voice";
import { VoiceTab } from "./voice-tab";

export function VoiceTable({ columns }: { columns: ColumnDef<Voice, any>[] }) {
  const {
    voices,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    createRef,
    isLoading,
  } = useVoice();

  return (
    <>
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center flex-none">
            <VoiceTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline !outline-none"
                onClick={() => createRef.current?.showModal()}
                startIcon={<Plus size={16} />}
                variant="link"
              >
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={voices}
              loading={isLoading}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardBody>
      </Card>
      <CreateVoiceModal />
      <DeleteVoiceModal />
    </>
  );
}
