"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { useRouter } from "next/navigation";
import pLimit from "p-limit";
import { useRef, useState } from "react";

import { createAudioTrackAction } from "@/app/(admin)/mm/audio-track/action";
import { uploadFileWithTus } from "@/components/uploader";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import {
  AudioTrackCreationState,
  AudioTrackToBeCreated,
  BulkUploadStage,
} from "./types";

const limit = pLimit(5);

interface HookProp {
  id: string;
}

const useHook = ({ id: _id }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const shouldRedirectRef = useRef(true);

  const [stage, setStage] = useState<BulkUploadStage>("file-picker");
  const [isLoading, setIsLoading] = useState(false);
  const [audioTracksToBeCreated, setAudioTracksToBeCreated] = useState<
    AudioTrackToBeCreated[]
  >([]);

  const updateState = (
    index: number,
    state: AudioTrackCreationState,
    errors?: Record<string, string>,
  ) => {
    setAudioTracksToBeCreated((prevList) => {
      const newList = [...prevList];
      newList[index] = {
        ...newList[index],
        state,
        errors,
      };
      return newList;
    });
  };

  const handleCreateAudioTrack = async (index: number) => {
    const dto = audioTracksToBeCreated[index];
    updateState(index, AudioTrackCreationState.PROCESSING);

    try {
      // 使用 tus 上传音频文件
      const uploadResult = await uploadFileWithTus(dto.file, {
        uploadDir: uploadPaths.mm.url(),
      });
      const fileUrl = uploadResult.fileInfo.url;
      if (!fileUrl) {
        updateState(index, AudioTrackCreationState.FAILED);
        return await Promise.reject(new Error("上传失败"));
      }

      // 如果有封面图，上传到 MinIO
      let coverUrl: string | undefined;
      if (dto.coverBlob) {
        try {
          // 从 Blob 类型中提取文件扩展名
          const mimeType = dto.coverBlob.type;
          const extension = mimeType.split("/")[1] || "jpg";
          // 创建 File 对象以便上传
          const coverFile = new File([dto.coverBlob], `cover.${extension}`, {
            type: mimeType,
          });
          const coverUploadResult = await uploadFileWithTus(coverFile, {
            uploadDir: uploadPaths.mm.cover(),
          });
          if (coverUploadResult.fileInfo.url) {
            coverUrl = coverUploadResult.fileInfo.url;
          }
        } catch (coverError) {
          // 封面图上传失败不应阻止整个流程，仅记录警告
          console.warn("封面图上传失败:", coverError);
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 移除 file、coverBlob 和 state 字段
      const { file, coverBlob, state: _state, ...createData } = dto;
      createData.url = fileUrl;
      createData.coverUrl = coverUrl; // 使用上传后的 MinIO URL
      const createResp = await createAudioTrackAction(createData);
      if (createResp.success) {
        updateState(index, AudioTrackCreationState.SUCCESS);
      } else {
        updateState(index, AudioTrackCreationState.FAILED);
        return await Promise.reject(
          new Error(createResp.message || "创建失败"),
        );
      }
    } catch (error: unknown) {
      updateState(index, AudioTrackCreationState.FAILED);
      const errorMessage = error instanceof Error ? error.message : "创建失败";
      return Promise.reject(new Error(errorMessage));
    }
  };

  const retry = async (index: number) => {
    await handleCreateAudioTrack(index);
  };

  const handleCreate = async () => {
    setIsLoading(true);
    shouldRedirectRef.current = true;
    try {
      const creationPromises = audioTracksToBeCreated.map((dto, index) =>
        limit(() => {
          if (dto.state === AudioTrackCreationState.SUCCESS) {
            return Promise.resolve();
          }
          return handleCreateAudioTrack(index);
        }),
      );
      const results = await Promise.allSettled(creationPromises);
      // 判断是否有失败的请求
      const hasFailed = results.some((result) => result.status === "rejected");
      if (hasFailed) {
        toaster.error("部分音乐创建失败");
      } else {
        toaster.success("创建音乐成功");
        if (shouldRedirectRef.current) {
          router.push(routes.apps.mm.audioTrack.index.path);
        }
      }
    } catch {
      toaster.error("创建音乐失败");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    stage,
    setStage,
    isLoading,
    handleCreate,
    retry,
    audioTracksToBeCreated,
    setAudioTracksToBeCreated,
  };
};

const [useBulkUploadAudioTrack, BulkUploadAudioTrackProvider] =
  createHookedContext(useHook);

export { useBulkUploadAudioTrack, BulkUploadAudioTrackProvider };
