"use client";

import { Download, Plus } from "lucide-react";
import { useState } from "react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { PermissionGuard } from "@/components/permission-guard";
import { BaseSheet } from "@/components/sheet";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { permissions } from "@/lib/route";

import { CreateTriggerModal } from "./create-trigger";
import { getTriggerExportColumns } from "./trigger-column";
import { TriggerEditTable } from "./trigger-edit-table";
import TriggerSearchBar from "./trigger-search";

export default function TriggerInfoDrawer() {
  const { openDrawer, setOpenDrawer, character } = useCharacter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { exportVisible, setExportVisible, handleExport, wwwEndpoint } =
    useTrigger();

  return (
    <>
      <BaseSheet
        open={openDrawer === "trigger"}
        onOpenChange={() => {
          setOpenDrawer(false);
        }}
        title={`${character?.name} 的触发器`}
        contentClassName="min-w-[891px]"
      >
        <div className="px-4 pt-4">
          <TriggerSearchBar />
        </div>

        <div className="flex items-center justify-start gap-3 px-4 py-4">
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
      </BaseSheet>
      <CreateTriggerModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
      {exportVisible ? (
        <ExportModal
          api={handleExport}
          columns={getTriggerExportColumns(wwwEndpoint)}
          filename={`角色${character?.name}下的触发器${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => {
            setExportVisible(false);
          }}
          title="触发器导出"
        />
      ) : null}
    </>
  );
}
