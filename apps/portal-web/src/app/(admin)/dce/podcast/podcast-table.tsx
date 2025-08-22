"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { useCallback, useMemo, useState } from "react";

import { NakedCard } from "@/components/card-container";
import {
  ControlledDataTable,
  type UpdateFieldDto,
} from "@/components/data-table";
import { type PodcastWithAccessPolicy } from "@/features/podcast";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updatePodcastAction } from "./action";
import { DeletePodcastModal } from "./delete-podcast";
import { getPodcastColumns } from "./podcast-columns";
import { PodcastShelf } from "./podcast-shelf";
import { PodcastTableToolbar } from "./podcast-table-toolbar";
import { usePodcast } from "./use-podcast";

export function PodcastTable() {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });

  const {
    podcasts,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    tunedLlmOptions,
    currentTab,
  } = usePodcast();

  const [deletingPodcast, setDeletingPodcast] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfPodcast, setShelfPodcast] = useState<
    PodcastWithAccessPolicy | undefined
  >(undefined);

  const handleUpdate = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const _podcast = podcasts[rowIndex];
      try {
        let updatePayload: Record<string, unknown>;

        if (columnId === "_batch") {
          updatePayload = value as Record<string, unknown>;
        } else {
          // 使用 lodash.set 处理嵌套字段更新
          updatePayload = {};
          lodash.set(updatePayload, columnId, value);
        }

        const response = await updatePodcastAction(_podcast.id, updatePayload);
        if (response.success) {
          toaster.success("播客列表更新成功");
        } else {
          toaster.error(response.message || "播客列表更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [podcasts, toaster],
  );

  const handleDeletePodcast = useCallback(
    (podcastId: string, podcastTitle: string) => {
      setDeletingPodcast({ id: podcastId, title: podcastTitle });
    },
    [],
  );

  const handleShowShelfDrawer = useCallback(
    (show: boolean, podcast?: PodcastWithAccessPolicy) => {
      setShowShelfDrawer(show);
      if (show && podcast) {
        setShelfPodcast(podcast);
      } else {
        setShelfPodcast(undefined);
      }
    },
    [],
  );

  const columns = useMemo(
    () =>
      getPodcastColumns({
        tunedLlmOptions,
        handleUpdate,
        handleDeletePodcast,
        handleShowShelfDrawer,
        canEdit,
        canDelete,
        canShelf,
      }),
    [
      tunedLlmOptions,
      canEdit,
      canDelete,
      canShelf,
      handleUpdate,
      handleDeletePodcast,
      handleShowShelfDrawer,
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
            data={podcasts}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={PodcastTableToolbar}
            columnVisibility={columnVisibility}
          />
        </div>
      </NakedCard>
      <DeletePodcastModal
        podcast={deletingPodcast}
        onClose={() => setDeletingPodcast(null)}
      />
      <PodcastShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        podcast={shelfPodcast}
        canShelf={canShelf}
      />
    </>
  );
}
