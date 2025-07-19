"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { DcaDetailDrawer } from "@/app/(admin)/dca/components/dca-detail-drawer";
import {
  type UpdateDigitalContentDraftDto,
  type DigitalContentDraft,
  type DigitalContentDraftStatus,
} from "@/features/digital-content-draft";

import {
  updateDigitalContentDraftStatusAction,
  getDigitalContentDraftAction,
  revalidateListAction,
  assignDigitalContentDraftAction,
  updateDigitalContentDraftAction,
} from "./action";
import { useDigitalContentDraft } from "./use-digital-content-draft";

export function AllDcaDetailDrawer() {
  const {
    detailDrawerOpen,
    handleCloseDetailDrawer,
    currentDraftIndex,
    draftIds,
    setCurrentDraftIndex,
  } = useDigitalContentDraft();

  const [isUpdating, setIsUpdating] = useState(false);
  const [currentDigitalContentDraft, setCurrentDigitalContentDraft] =
    useState<DigitalContentDraft | null>(null);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      setIsUpdating(true);
      const {
        data: updatedDigitalContentDraft,
        success,
        message,
      } = await updateDigitalContentDraftStatusAction(
        id,
        status as DigitalContentDraftStatus,
        false,
      );
      if (!success) {
        toast.error(message ?? "状态更新失败");
        return;
      }
      if (updatedDigitalContentDraft) {
        setCurrentDigitalContentDraft(updatedDigitalContentDraft);
        toast.success("状态更新成功");
      }
    } catch (error) {
      toast.error("状态更新失败");
      console.error("Failed to update status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNavigateTo = async (targetId: string) => {
    const targetIndex = draftIds.indexOf(targetId);
    if (targetIndex >= 0) {
      try {
        // 通过 action 获取最新的任务数据
        const {
          data: targetDigitalContentDraft,
          success,
          message,
        } = await getDigitalContentDraftAction(targetId);
        if (!success) {
          toast.error(message ?? "获取数据失败");
          return;
        }
        if (targetDigitalContentDraft) {
          setCurrentDraftIndex(targetIndex);
          setCurrentDigitalContentDraft(targetDigitalContentDraft);
        }
      } catch (error) {
        toast.error("获取数据失败");
        console.error("Failed to fetch digital content draft:", error);
      }
    }
  };

  const handleOpenChange = async (open: boolean) => {
    if (!open) {
      setCurrentDigitalContentDraft(null);
      handleCloseDetailDrawer();
      await revalidateListAction();
    }
  };

  const handleAssign = async (id: string, email: string) => {
    const { success, message, errors } = await assignDigitalContentDraftAction(
      id,
      email,
      false,
    );
    return { success, message, errors };
  };

  const handleUpdate = async (
    id: string,
    data: UpdateDigitalContentDraftDto,
  ) => {
    try {
      await updateDigitalContentDraftAction(id, data, false);
      // 更新成功后，重新获取数据以显示最新状态
      const { data: updatedDraft, success: fetchSuccess } =
        await getDigitalContentDraftAction(id);
      if (fetchSuccess && updatedDraft) {
        setCurrentDigitalContentDraft(updatedDraft);
      }
    } catch (error) {
      console.error("Failed to update digital content draft:", error);
    }
  };

  useEffect(() => {
    if (currentDraftIndex >= 0 && currentDraftIndex < draftIds.length) {
      const targetId = draftIds[currentDraftIndex];
      if (
        !currentDigitalContentDraft ||
        currentDigitalContentDraft.id !== targetId
      ) {
        void handleNavigateTo(targetId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init only
  }, [currentDraftIndex, draftIds]);

  return (
    <DcaDetailDrawer
      open={detailDrawerOpen}
      onOpenChange={handleOpenChange}
      data={currentDigitalContentDraft}
      onStatusChange={handleStatusChange}
      isUpdating={isUpdating}
      currentDraftIndex={currentDraftIndex}
      draftIds={draftIds}
      onNavigateTo={handleNavigateTo}
      onAssign={handleAssign}
      onUpdate={handleUpdate}
    />
  );
}
