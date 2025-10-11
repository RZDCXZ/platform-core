"use client";

import { AudioTrackPicker } from "./audio-track-picker";
import { AudioTrackTable } from "./audio-track-table";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

function BulkUploadAudioTrack() {
  const { stage } = useBulkUploadAudioTrack();

  if (stage === "creating") {
    return <AudioTrackTable />;
  }

  return <AudioTrackPicker />;
}

export { BulkUploadAudioTrack };
