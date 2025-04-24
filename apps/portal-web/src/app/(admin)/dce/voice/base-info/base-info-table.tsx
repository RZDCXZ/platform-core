"use client";

import { useVoice } from "@/app/(admin)/dce/voice/use-voice";
import { getVoiceBaseInfoColumns } from "./base-info-columns";
import { VoiceTable } from "../voice-table";
export function VoiceBaseInfoTable() {
  const {
    handleUpdateVoice,
    canDelete,
    showDeleteConfirm,
  } = useVoice();
  const voiceBaseInfoColumns = getVoiceBaseInfoColumns({
    handleUpdate: handleUpdateVoice,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return (<VoiceTable columns={voiceBaseInfoColumns} />);
}
