"use client";

import { useCallback, useMemo, useState } from "react";

import { deleteTriggerAction } from "@/app/(admin)/dce/character/action";
import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { TriggerWebsiteSettingModal } from "@/app/(admin)/dce/components/trigger-website-setting-cell";
import { ControlledDataTable } from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { type Trigger } from "@/features/trigger";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { getTriggerEditColumns } from "./trigger-column";

export function TriggerEditTable() {
  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    handleUpdateTrigger,
    triggerOptions,
    triggers,
    handleUpdateWebsiteSettingInfo,
    setTriggers,
  } = useTrigger();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = useCallback(
    async (triggerToDelete: Trigger) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除触发器 <b>{triggerToDelete.description}</b>
              。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteTriggerAction(triggerToDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("触发器删除成功");
              setTriggers((pre) =>
                pre.filter((t) => t.id !== triggerToDelete.id),
              );
            } else {
              toaster.error(response.message || "触发器删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, setTriggers, toaster],
  );

  // 弹窗状态管理
  const [modalState, setModalState] = useState<{
    open: boolean;
    trigger: Trigger | null;
    mode: "view" | "edit";
  }>({
    open: false,
    trigger: null,
    mode: "edit",
  });

  const handleWebsiteSettingEdit = (trigger: Trigger) => {
    setModalState({
      open: true,
      trigger,
      mode: "edit",
    });
  };

  const handleWebsiteSettingView = (trigger: Trigger) => {
    setModalState({
      open: true,
      trigger,
      mode: "view",
    });
  };

  const handleModalClose = () => {
    setModalState({
      open: false,
      trigger: null,
      mode: "edit",
    });
  };

  const columns = useMemo(
    () =>
      getTriggerEditColumns({
        handleUpdate: handleUpdateTrigger,
        triggerOptions,
        onDelete: (trigger: Trigger) => {
          handleDelete(trigger);
        },
        canDelete,
        onWebsiteSettingEdit: handleWebsiteSettingEdit,
        onWebsiteSettingView: handleWebsiteSettingView,
      }),
    [canDelete, handleDelete, handleUpdateTrigger, triggerOptions],
  );

  return (
    <>
      <div className="flex-1 overflow-auto px-4">
        <ControlledDataTable
          className="bg-card border-border h-full rounded-lg border-[0.5px]"
          columns={columns}
          data={triggers}
          tableScroll={false}
          context={{ disableEdit: !canEdit }}
          showPagination={false}
        />
      </div>

      <TriggerWebsiteSettingModal
        trigger={modalState.trigger}
        mode={modalState.mode}
        open={modalState.open}
        onOpenChange={handleModalClose}
        onUpdate={handleUpdateWebsiteSettingInfo}
      />
    </>
  );
}
