"use client";

import { Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

export function AudioTrackTableToolbar() {
  const { isLoading, setStage, handleCreate, audioTracksToBeCreated } =
    useBulkUploadAudioTrack();

  return (
    <div className="flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-start gap-2 text-sm">
        <div>确定后请点击导入按钮</div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          disabled={isLoading || !audioTracksToBeCreated.length}
          onClick={handleCreate}
        >
          <Upload size={16} />
          导入
        </Button>
        <Button
          disabled={isLoading}
          className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          onClick={() => {
            setStage("file-picker");
          }}
          variant="outline"
        >
          <X size={16} />
          取消
        </Button>
      </div>
    </div>
  );
}
