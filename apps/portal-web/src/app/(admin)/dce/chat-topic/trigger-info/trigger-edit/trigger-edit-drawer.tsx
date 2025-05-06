"use client";

import { PermissionGuard } from "@/components/permission-guard";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { permissions } from "@/lib/route";
import { Button } from "@repo/ui/button";
import { Drawer } from "@repo/ui/drawer";
import { Download, Plus } from "@repo/ui/icons";
import { useChatTopic } from "../../use-chat-topic";
import { CreateTriggerModal } from "./create-trigger";
import { DeleteTriggerModal } from "./delete-trigger";
import { TriggerEditTable } from "./trigger-edit-table";
import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { triggerExportColumns } from "./trigger-column";

export default function TriggerInfoDrawer() {
  const { openDrawer, setOpenDrawer, chatTopic } = useChatTopic();
  const { createTriggerRef, exportVisible, setExportVisible, handleExport } =
    useTrigger();

  const side = (
    <div className="flex flex-col h-full bg-white p-6 w-[666px] text-[14px] gap-6">
      <div className="flex-none font-semibold">{`${chatTopic?.title} 的触发器`}</div>
      <div className="flex justify-start items-center gap-6">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <Button
            className="flex justify-center items-center gap-[10px] !outline-none"
            onClick={() => createTriggerRef.current?.showModal()}
            size="sm"
          >
            <Plus />
            新建
          </Button>
        </PermissionGuard>

        <Button
          className="flex justify-center items-center gap-[10px]"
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
  );

  return (
    <Drawer
      end
      side={side}
      open={openDrawer}
      className="!w-fit z-50"
      onClickOverlay={() => {
        setOpenDrawer(false);
      }}
    >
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
    </Drawer>
  );
}
