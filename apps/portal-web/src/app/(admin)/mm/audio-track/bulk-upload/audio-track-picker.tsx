"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Uploader } from "@/components/uploader";
import { FileTypeAlias, UploadFileInfo } from "@/components/uploader/types";
import { parseAudioFile } from "@/features/audio-track/utils/audio-metadata";

import { AudioTrackCreationState } from "./types";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

function AudioTrackPicker() {
  const { setStage, setAudioTracksToBeCreated } = useBulkUploadAudioTrack();
  const handleParseAudioFiles = async (items: UploadFileInfo[]) => {
    // 过滤出有效的音频文件
    const audioItems = items.filter(
      (item) => item.file && item.file.type.startsWith("audio/"),
    );
    // 如果没有音频文件，阻止上传
    if (audioItems.length === 0) {
      return false;
    }
    setStage("creating");
    // 异步解析所有音频文件的元数据
    const audioTracksWithMetadata = await Promise.all(
      audioItems.map(async (item) => {
        try {
          const metadata = await parseAudioFile(item.file!);
          return {
            file: item.file!,
            title: metadata.title || item.nameWithoutExtension, // 优先使用元数据中的标题，否则使用文件名
            url: "", // 将在上传后设置
            artist: metadata.artist,
            lyrics: metadata.lyrics,
            genre: metadata.genre,
            coverBlob: metadata.coverBlob,
            publishTime: metadata.publishTime,
            albumName: metadata.albumName,
            durationMillisec: metadata.durationMillisec,
            state: AudioTrackCreationState.WAITING,
          };
        } catch (error) {
          // 如果解析失败，使用文件名作为默认值
          return {
            file: item.file!,
            title: item.nameWithoutExtension,
            url: "",
            description: undefined,
            lyrics: undefined,
            artist: undefined,
            genre: undefined,
            coverBlob: undefined,
            publishTime: undefined,
            albumName: undefined,
            durationMillisec: undefined,
            tags: [],
            state: AudioTrackCreationState.WAITING,
          };
        }
      }),
    );
    // 设置解析后的音频轨道数据
    setAudioTracksToBeCreated(audioTracksWithMetadata);
  };

  return (
    <Card className="rounded border-[0.5px] p-5">
      <CardContent className="h-[500px] p-0">
        <Uploader
          multiple
          accept={FileTypeAlias.AUDIO}
          layout={{
            selector: "drag-drop",
          }}
          upload={{
            autoUpload: false,
          }}
          context={{
            callbacks: {
              onBatchAdd: handleParseAudioFiles,
            },
          }}
        />
      </CardContent>
    </Card>
  );
}

export { AudioTrackPicker };
