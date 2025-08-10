"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";

import {
  updateDigitalContentDraftStatusAction,
  getDigitalContentDraftAction,
  revalidateListAction,
  assignDigitalContentDraftAction,
  updateDigitalContentDraftAction,
} from "@/app/(admin)/dca/action";
import { useDca } from "@/app/(admin)/dca/context";
import {
  type UpdateDigitalContentDraftDto,
  type DigitalContentDraft,
  type DigitalContentDraftStatus,
} from "@/features/digital-content-draft";

import { DcaDetailDrawerContent as DcaDetailDrawerComponent } from "./dca-detail-drawer-content";

export function DcaDetailDrawer() {
  const { digitalContentDrafts, selectedDraft, setSelectedDraft } = useDca();

  const [isUpdating, setIsUpdating] = useState(false);
  const [currentDigitalContentDraft, setCurrentDigitalContentDraft] =
    useState<DigitalContentDraft | null>(null);
  const [currentDraftIndex, setCurrentDraftIndex] = useState<number>(-1);
  const [draftIds, setDraftIds] = useState<string[]>([]);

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

  // Effect to handle selectedDraft changes
  useEffect(() => {
    if (selectedDraft) {
      const ids = digitalContentDrafts.map((item) => item.id);
      const currentIndex = ids.indexOf(selectedDraft.id);
      setDraftIds(ids);
      setCurrentDraftIndex(currentIndex);
      setCurrentDigitalContentDraft(selectedDraft);
    }
  }, [selectedDraft, digitalContentDrafts]);

  const handleOpenChange = async (open: boolean) => {
    if (!open) {
      setCurrentDigitalContentDraft(null);
      setSelectedDraft(null);
      setDraftIds([]);
      setCurrentDraftIndex(-1);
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
    <DcaDetailDrawerComponent
      open={!!selectedDraft}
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
