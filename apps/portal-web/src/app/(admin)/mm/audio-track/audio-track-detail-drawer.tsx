"use client";

import { msToParts } from "@repo/ts-utils/time";
import dayjs from "dayjs";

import { AudioCropper } from "@/components/audio-cropper";
import { FilePreview, FileTypes } from "@/components/file-preview";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

import { useAudioTrack } from "./use-audio-track";

export function AudioTrackDetailDrawer() {
  const { selectedAudioTrack, setSelectedAudioTrack } = useAudioTrack();
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedAudioTrack(undefined);
    }
  };
  const calculateDuration = () => {
    if (
      selectedAudioTrack &&
      typeof selectedAudioTrack.durationMillisec === "number"
    ) {
      const duration = selectedAudioTrack.durationMillisec;
      // 向上取整到秒
      const roundedDuration = Math.ceil(duration / 1000) * 1000;
      const { min, sec } = msToParts(roundedDuration);
      return `${min.padStart(2, "0")}:${sec.padStart(2, "0")}`;
    }
    return "--";
  };
  return (
    <Sheet open={!!selectedAudioTrack} onOpenChange={handleOpenChange}>
      <SheetContent
        className="bg-background min-w-[888px] gap-0 p-0"
        side="right"
      >
        <SheetTitle className="text-foreground/80 h-13 border-border inline-flex items-center justify-between border-b-[0.5px] px-5 text-sm font-medium">
          {selectedAudioTrack?.title}
        </SheetTitle>
        <ScrollArea className="h-[calc(100vh-52px)]">
          <div className="inline-flex w-1/2 flex-col items-start justify-start gap-6 self-stretch p-5">
            <AudioCropper
              url={selectedAudioTrack?.url ?? ""}
              key={selectedAudioTrack?.url}
              editable={false}
              showCopyUrlButton
            />
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                封面图
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.coverUrl ? (
                  <FilePreview
                    file={selectedAudioTrack.coverUrl}
                    fileType={FileTypes.IMAGE}
                    className="h-28 w-28 rounded"
                  />
                ) : (
                  "--"
                )}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                作者
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.artist || "--"}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                专辑名
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.albumName || "--"}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                发行时间
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.publishTime
                  ? dayjs(selectedAudioTrack.publishTime).format("YYYY年")
                  : "--"}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                风格
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.genre || "--"}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                时长
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {calculateDuration()}
              </div>
            </div>
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                歌词
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {selectedAudioTrack?.lyrics ? (
                  <pre className="whitespace-pre-wrap">
                    {selectedAudioTrack.lyrics}
                  </pre>
                ) : (
                  "--"
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
