"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useAudioTrackCreationColumns } from "./audio-track-columns";
import { AudioTrackTableToolbar } from "./audio-track-table-toolbar";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

function AudioTrackTable() {
  const { audioTracksToBeCreated } = useBulkUploadAudioTrack();
  const audioTrackCreationColumns = useAudioTrackCreationColumns();
  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={audioTrackCreationColumns}
          data={audioTracksToBeCreated}
          showPagination={false}
          tableScroll={false}
          toolbarComponent={AudioTrackTableToolbar}
        />
      </div>
    </NakedCard>
  );
}

export { AudioTrackTable };
