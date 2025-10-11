"use client";

import { FileUpload } from "@/components/file-upload";
import { Card, CardContent } from "@/components/ui/card";
import { parseAudioFile } from "@/features/audio-track/utils/audio-metadata";

import { AudioTrackCreationState } from "./types";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

function AudioTrackPicker() {
  const { setStage, setAudioTracksToBeCreated } = useBulkUploadAudioTrack();

  return (
    <Card className="rounded border-[0.5px] p-5">
      <CardContent className="h-[500px] p-0">
        <FileUpload
          autoUpload={false}
          fileFilter={async (_file, _index, files) => {
            // 过滤出有效的音频文件
            const audioFiles = files.filter((file) =>
              file instanceof File
            );
            // 如果没有音频文件，阻止上传
            if (audioFiles.length === 0) {
              return false;
            }
            setStage("creating");
            // 异步解析所有音频文件的元数据
            const audioTracksWithMetadata = await Promise.all(
              audioFiles.map(async (file) => {
                const fileName = (file as File).name.split(".").slice(0, -1).join(".");
                try {
                  const metadata = await parseAudioFile(file as File);
                  return {
                    file: file as File,
                    title: metadata.title || fileName, // 优先使用元数据中的标题，否则使用文件名
                    url: "", // 将在上传后设置
                    artist: metadata.artist,
                    lyrics: metadata.lyrics,
                    genre: metadata.genre,
                    coverUrl: metadata.coverUrl,
                    publishTime: metadata.publishTime,
                    albumName: metadata.albumName,
                    durationMillisec: metadata.durationMillisec,
                    state: AudioTrackCreationState.WAITING,
                  };
                } catch (error) {
                  // 如果解析失败，使用文件名作为默认值
                  return {
                    file: file as File,
                    title: fileName,
                    url: "",
                    description: undefined,
                    lyrics: undefined,
                    artist: undefined,
                    genre: undefined,
                    coverUrl: undefined,
                    publishTime: undefined,
                    albumName: undefined,
                    durationMillisec: undefined,
                    tags: [],
                    state: AudioTrackCreationState.WAITING,
                  };
                }
              })
            );
            // 设置解析后的音频轨道数据
            setAudioTracksToBeCreated(audioTracksWithMetadata);
            return false;
          }}
          mode="drag"
          multiple
          uploadInputClassName="h-[500px]! !bg-opacity-0"
          accept="audio/*"
        />
      </CardContent>
    </Card>
  );
}

export { AudioTrackPicker };
