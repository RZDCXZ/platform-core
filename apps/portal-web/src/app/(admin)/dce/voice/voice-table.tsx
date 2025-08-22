"use client";

import { useCallback, useMemo, useState } from "react";

import { NakedCard } from "@/components/card-container";
import {
  ControlledDataTable,
  type UpdateFieldDto,
} from "@/components/data-table";
import { type Voice } from "@/features/voice";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateVoiceAction } from "./action";
import { DeleteVoiceModal } from "./delete-voice";
import { useVoice } from "./use-voice";
import { getVoiceColumns } from "./voice-columns";
import { VoiceShelf } from "./voice-shelf";
import { VoiceTableToolbar } from "./voice-table-toolbar";

export function VoiceTable({ currentTab }: { currentTab: string }) {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canView } = usePermission({
    requiredPermissions: [permissions.dce.view],
  });
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });

  const {
    voices,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    ttsModelOptions,
  } = useVoice();

  const [toBeDeleteVoice, setToBeDeleteVoice] = useState<Voice | undefined>();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfVoice, setShelfVoice] = useState<Voice | undefined>();

  const handleUpdateVoice = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const voice = voices[rowIndex];
      try {
        const response = await updateVoiceAction(voice.id, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("声音列表已更新");
        } else {
          toaster.error(response.message || "声音列表更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [voices, toaster],
  );

  const showDeleteConfirm = useCallback(
    (id?: Voice["id"]) => {
      if (!id) {
        setToBeDeleteVoice(undefined);
      } else {
        setToBeDeleteVoice(voices.find(({ id: cid }) => cid === id));
      }
    },
    [voices],
  );

  const handleShowShelfDrawer = useCallback((open: boolean, voice?: Voice) => {
    setShelfVoice(voice);
    setShowShelfDrawer(open);
  }, []);

  const columns = useMemo(
    () =>
      getVoiceColumns({
        handleUpdate: handleUpdateVoice,
        onDelete: showDeleteConfirm,
        canDelete,
        ttsModelOptions,
        handleShowShelfDrawer,
        canShelf,
        canView,
      }),
    [
      handleUpdateVoice,
      showDeleteConfirm,
      canDelete,
      ttsModelOptions,
      handleShowShelfDrawer,
      canShelf,
      canView,
    ],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible = column.meta?.tabs?.includes(currentTab) ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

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
        canShelf={canShelf}
      />
    </>
  );
}
