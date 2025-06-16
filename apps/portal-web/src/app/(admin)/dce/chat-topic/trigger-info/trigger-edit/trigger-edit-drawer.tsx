"use client";

import { Download, Plus } from "lucide-react";

import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { permissions } from "@/lib/route";

import { CreateTriggerModal } from "./create-trigger";
import { DeleteTriggerModal } from "./delete-trigger";
import { getTriggerExportColumns } from "./trigger-column";
import { TriggerEditTable } from "./trigger-edit-table";
import TriggerSearchBar from "./trigger-search";

export default function TriggerInfoDrawer() {
  const { openDrawer, setOpenDrawer, chatTopic } = useChatTopic();
  const {
    setShowCreateModal,
    exportVisible,
    setExportVisible,
    handleExport,
    wwwEndpoint,
  } = useTrigger();

  return (
    <>
      <Sheet
        open={openDrawer}
        onOpenChange={() => {
          setOpenDrawer(false);
        }}
      >
        <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[666px] rounded-none pb-4">
          <SheetHeader className="px-6">
            <SheetTitle className="text-sm font-medium">{`${chatTopic?.title} 的触发器`}</SheetTitle>
          </SheetHeader>

          <div className="px-6">
            <TriggerSearchBar />
          </div>

          <div className="flex items-center justify-start gap-3 px-6">
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="outline-hidden! flex items-center justify-center gap-[10px] rounded-lg"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                size="sm"
              >
                <Plus />
                新建
              </Button>
            </PermissionGuard>
            <Button
              className="flex items-center justify-center gap-[10px] rounded-lg"
              onClick={() => {
                setExportVisible(true);
              }}
              size="sm"
            >
              <Download />
              导出
            </Button>
          </div>
          <TriggerEditTable />
        </SheetContent>
      </Sheet>
      <CreateTriggerModal />
      <DeleteTriggerModal />
      {exportVisible ? (
        <ExportModal
          api={handleExport}
          columns={getTriggerExportColumns(wwwEndpoint)}
          filename={`${chatTopic?.title}下的触发器${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="触发器导出"
        />
      ) : null}
    </>
  );
}
