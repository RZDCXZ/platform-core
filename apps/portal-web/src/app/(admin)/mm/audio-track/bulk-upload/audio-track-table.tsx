"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useAudioTrackCreationColumns } from "./audio-track-columns";
import { AudioTrackTableToolbar } from "./audio-track-table-toolbar";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

function AudioTrackTable() {
  const { audioTracksToBeCreated } = useBulkUploadAudioTrack();
  const audioTrackCreationColumns = useAudioTrackCreationColumns();

  return (
    <TableCard className="bg-transparent">
      <ControlledDataTable
        columns={audioTrackCreationColumns}
        data={audioTracksToBeCreated}
        showPagination={false}
        tableScroll={false}
        toolbarComponent={AudioTrackTableToolbar}
      />
    </TableCard>
  );
}

export { AudioTrackTable };
