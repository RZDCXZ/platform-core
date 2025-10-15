import { type BatchItem, FILE_STATES, type UploadyProps } from "@rpldy/uploady";

import { uploadFileWithTus } from "@/lib/upload/tus-upload";

export const send: UploadyProps["send"] = (
  items,
  endpoint,
  sendOptions,
  onProgress,
) => {
  if (items.length > 1) {
    throw new Error(
      "Only 1 file can be uploaded per request (use concurrent = 1)",
    );
  }

  const promises = items.map(async (item: BatchItem) => {
    const params = sendOptions.params || {};
    const dir = (params.dir || "") as string;
    const hashFile = (params.hashFile || false) as boolean;
    const enableCache = (params.enableCache || false) as boolean;

    // 进度回调适配
    const progressCallback = onProgress
      ? (loaded: number, total: number) => {
          const progressData = {
            loaded,
            total,
          };
          onProgress(progressData, [
            item as unknown as Record<string, unknown>,
          ]);
        }
      : undefined;

    try {
      if (item.state === FILE_STATES.ERROR || !(item.file instanceof File)) {
        throw new Error("item cannot be processed");
      }

      const uploadResult = await uploadFileWithTus({
        file: item.file,
        dir,
        hashFile,
        enableCache,
        onProgress: progressCallback,
        endpoint,
      });

      return {
        status: 200,
        state: FILE_STATES.FINISHED,
        response: {
          data: {
            success: true,
            data: {
              ...uploadResult,
            },
          },
        },
      };
    } catch (error) {
      return {
        status: 500,
        state: FILE_STATES.ERROR,
        response: error instanceof Error ? error.message : "Upload failed",
      };
    }
  });

  return {
    request: promises[0],
    abort: () => false,
    senderType: "uploady-sender",
  };
};
