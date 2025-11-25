"use client";

import { useCallback, useState } from "react";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { Album } from "@/features/album";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useAlbumColumns } from "./album-columns";
import { AlbumTableToolbar } from "./album-table-toolbar";
import { AudioTrackView } from "./components/audio-track-view";
import { useAlbum } from "./use-album";

export function AlbumTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    albums,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useAlbum();

  // 弹窗状态管理
  const [viewingAlbum, setViewingAlbum] = useState<Album | null>(null);

  const handleAudioTrackView = useCallback((album: Album) => {
    setViewingAlbum(album);
  }, []);

  const handleAudioTrackClose = useCallback(() => {
    setViewingAlbum(null);
  }, []);

  const { columns, columnVisibility } = useAlbumColumns({
    onAudioTrackView: handleAudioTrackView,
  });

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={albums}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: !canEdit }}
              showPagination={false}
              toolbarComponent={AlbumTableToolbar}
              columnVisibility={columnVisibility}
            />
          </div>
        </CardContent>
      </Card>
      {viewingAlbum && (
        <AudioTrackView
          open={!!viewingAlbum}
          onOpenChange={(open) => {
            if (!open) {
              handleAudioTrackClose();
            }
          }}
          albumId={viewingAlbum.id}
        />
      )}
    </>
  );
}

