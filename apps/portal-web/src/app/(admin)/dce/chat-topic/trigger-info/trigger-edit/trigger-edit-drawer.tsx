"use client";

import { Download, Plus } from "@repo/ui/icons";

import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { permissions } from "@/lib/route";

import { CreateTriggerModal } from "./create-trigger";
import { DeleteTriggerModal } from "./delete-trigger";
import { triggerExportColumns } from "./trigger-column";
import { TriggerEditTable } from "./trigger-edit-table";

export default function TriggerInfoDrawer() {
  const { openDrawer, setOpenDrawer, chatTopic } = useChatTopic();
  const { setShowCreateModal, exportVisible, setExportVisible, handleExport } =
    useTrigger();

  return (
    <>
      <Drawer
        open={openDrawer}
        direction="right"
        shouldScaleBackground
        onClose={() => {
          setOpenDrawer(false);
        }}
      >
        <DrawerContent className="left-auto right-0 top-0 mt-0 rounded-none">
          <div className="flex h-full w-[666px] flex-col gap-6 bg-white p-6 text-[14px]">
            <div className="flex-none font-semibold">{`${chatTopic?.title} 的触发器`}</div>
            <div className="flex items-center justify-start gap-6">
              <PermissionGuard requiredPermissions={[permissions.dce.create]}>
                <Button
                  className="flex items-center justify-center gap-[10px] !outline-none"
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
                className="flex items-center justify-center gap-[10px]"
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
          </div>
        </DrawerContent>
      </Drawer>
      <CreateTriggerModal />
      <DeleteTriggerModal />
      {exportVisible ? (
        <ExportModal
          api={handleExport}
          columns={triggerExportColumns}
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
