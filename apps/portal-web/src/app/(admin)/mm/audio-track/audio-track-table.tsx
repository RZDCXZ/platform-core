"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useAudioTrackColumns } from "./audio-track-columns";
import { AudioTrackDetailDrawer } from "./audio-track-detail-drawer";
import { AudioTrackTableToolbar } from "./audio-trakc-table-toolbar";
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
      <TableCard>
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
      </TableCard>
      <AudioTrackDetailDrawer />
    </>
  );
}
