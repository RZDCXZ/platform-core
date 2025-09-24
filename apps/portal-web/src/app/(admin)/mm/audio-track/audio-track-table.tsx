"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useAudioTrackColumns } from "./audio-track-columns";
import { AudioTrackDetailDrawer } from "./audio-track-detail-drawer";
import { AudioTrackTableToolbar } from "./audio-trakc-table-toolbar";
import { DeleteAudioTrackModal } from "./delete-audio-track";
import { useAudioTrack } from "./use-audio-track";

export function AudioTrackTable() {
  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.mm.audioTrack.edit],
  });

  const { audioTracks, handlePageChange, pageIndex, pageSize, sorting, total } =
    useAudioTrack();

  const columns = useAudioTrackColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={audioTracks}
              onPageChange={handlePageChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: !hasPermission }}
              showPagination={false}
              toolbarComponent={AudioTrackTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      <AudioTrackDetailDrawer />
      <DeleteAudioTrackModal />
    </>
  );
}
