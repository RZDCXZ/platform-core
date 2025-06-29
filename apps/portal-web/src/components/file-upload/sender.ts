import { type BatchItem, FILE_STATES, type UploadyProps } from "@rpldy/uploady";

import { uploadFileWithTus } from "@/lib/upload/tus-upload";

interface UploadResult {
  url: string;
  name: string;
  hash?: string;
}

export const send: UploadyProps["send"] = (
  items,
  url,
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
    const syncResource = (params.syncResource || false) as boolean;
    const labelKeys = (params.labelKeys || "") as string;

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
      let uploadResult: UploadResult;
      if (item.file instanceof File) {
        uploadResult = await uploadFileWithTus({
          file: item.file,
          dir,
          hashFile: hashFile || syncResource,
          onProgress: progressCallback,
        });

        if (syncResource) {
          const formData = new FormData();
          formData.append("file", uploadResult.url);
          formData.append("name", uploadResult.name);
          formData.append("md5Metadata", uploadResult.hash || "");
          formData.append("dir", dir);
          formData.append("hashFile", String(hashFile));
          formData.append("syncResource", String(syncResource));
          formData.append("labelKeys", labelKeys);

          await fetch(url || "/api/upload", {
            method: "POST",
            body: formData,
          });
        }
      } else {
        uploadResult = {
          url: item.url,
          name: item.url.split("/").pop() || "",
        };
      }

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
