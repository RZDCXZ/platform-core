"use client";

import { msToParts } from "@repo/ts-utils/helpers";
import dayjs from "dayjs";

import { AudioCropper } from "@/components/audio-cropper";
import { FilePreview, FileTypes } from "@/components/file-preview";
import { type DigitalContentDraft } from "@/features/digital-content-draft";

interface DcaDetailViewProps {
  data: DigitalContentDraft;
}

export function DcaDetailView({ data }: DcaDetailViewProps) {
  const audioMeta = data.audioTrackMetadata;

  const calculateDuration = () => {
    if (
      audioMeta &&
      typeof audioMeta.cutSuffixMillisec === "number" &&
      typeof audioMeta.cutPrefixMillisec === "number"
    ) {
      const duration =
        audioMeta.cutSuffixMillisec - audioMeta.cutPrefixMillisec;
      // 向上取整到秒
      const roundedDuration = Math.ceil(duration / 1000) * 1000;
      const { min, sec } = msToParts(roundedDuration);
      return `${min.padStart(2, "0")}:${sec.padStart(2, "0")}`;
    }
    return "--";
  };

  return (
    <div className="inline-flex w-1/2 flex-col items-start justify-start gap-6 self-stretch p-5">
      {/* 音频 */}
      <AudioCropper
        url={data.url}
        key={data.url}
        editable={false}
        startTime={
          audioMeta?.cutPrefixMillisec
            ? audioMeta.cutPrefixMillisec / 1000 // 转换为秒
            : undefined
        }
        endTime={
          audioMeta?.cutSuffixMillisec
            ? audioMeta.cutSuffixMillisec / 1000 // 转换为秒
            : undefined
        }
        showCopyUrlButton
      />

      {/* 文件名 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          文件名
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.title || "--"}
        </div>
      </div>

      {/* 封面图 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          封面图
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.coverUrl ? (
            <FilePreview
              file={audioMeta.coverUrl}
              fileType={FileTypes.IMAGE}
              className="h-28 w-28 rounded"
            />
          ) : (
            "--"
          )}
        </div>
      </div>

      {/* 作者 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          作者
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.author || "--"}
        </div>
      </div>

      {/* 专辑名 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          专辑名
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.albumName || "--"}
        </div>
      </div>

      {/* 发行时间 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          发行时间
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.publishTime
            ? dayjs(audioMeta.publishTime).format("YYYY年")
            : "--"}
        </div>
      </div>

      {/* 风格 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          风格
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.genre || "--"}
        </div>
      </div>

      {/* 时长 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          时长
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {calculateDuration()}
        </div>
      </div>

      {/* 歌词 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          歌词
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {audioMeta?.lyrics ? (
            <pre className="whitespace-pre-wrap">{audioMeta.lyrics}</pre>
          ) : (
            "--"
          )}
        </div>
      </div>

      {/* 备注 */}
      <div className="flex flex-col items-start justify-start gap-2">
        <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
          备注
        </div>
        <div className="text-foreground justify-center text-sm font-normal leading-tight">
          {data.annotation ? (
            <pre className="whitespace-pre-wrap">{data.annotation}</pre>
          ) : (
            "--"
          )}
        </div>
      </div>
    </div>
  );
}
