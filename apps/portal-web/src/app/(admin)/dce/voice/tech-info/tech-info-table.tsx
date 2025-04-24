"use client";

import { useVoice } from "../use-voice";
import { getVoiceTechInfoColumns } from "./tech-info-columns";
import { VoiceTable } from "../voice-table";

export function VoiceTechInfoTable() {
  const {
    handleUpdateVoice,
    ttsModelOptions,
    canDelete,
    showDeleteConfirm,
  } = useVoice();
  const voiceColumns = getVoiceTechInfoColumns({
    handleUpdate: handleUpdateVoice,
    ttsModelOptions,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return (<VoiceTable columns={voiceColumns} />);
}
