"use client";

import { useVoice } from "@/app/(admin)/dce/voice/use-voice";
import { VoiceTable } from "@/app/(admin)/dce/voice/voice-table";

import { getVoiceBaseInfoColumns } from "./base-info-columns";
export function VoiceBaseInfoTable() {
  const { handleUpdateVoice, canDelete, showDeleteConfirm } = useVoice();
  const voiceBaseInfoColumns = getVoiceBaseInfoColumns({
    handleUpdate: handleUpdateVoice,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return <VoiceTable columns={voiceBaseInfoColumns} />;
}
