"use client";

import { useVoice } from "@/app/(admin)/dce/voice/use-voice";
import { VoiceTable } from "@/app/(admin)/dce/voice/voice-table";

import { getVoiceTechInfoColumns } from "./tech-info-columns";

export function VoiceTechInfoTable() {
  const { handleUpdateVoice, ttsModelOptions, canDelete, showDeleteConfirm } =
    useVoice();
  const voiceColumns = getVoiceTechInfoColumns({
    handleUpdate: handleUpdateVoice,
    ttsModelOptions,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return <VoiceTable columns={voiceColumns} />;
}
