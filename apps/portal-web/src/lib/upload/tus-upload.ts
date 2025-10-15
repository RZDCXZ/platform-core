import * as tus from "tus-js-client";

export interface TusUploadOptions {
  file: File;
  dir?: string;
  hashFile?: boolean;
  onProgress?: (bytesUploaded: number, bytesTotal: number) => void;
  autoResume?: boolean;
  endpoint?: string;
  enableCache?: boolean; // 是否启用 localStorage 缓存，默认 false
}

export const uploadFileWithTus = (
  options: TusUploadOptions,
): Promise<{ name: string; url: string; hash?: string }> => {
  const {
    autoResume = true,
    hashFile = true,
    endpoint = "/api/tus-upload",
    enableCache = false, // 默认不启用缓存
    ...rest
  } = options;

  const doUpload = (resume: boolean) => {
    const { file, dir, onProgress } = rest;
    return new Promise<{ name: string; url: string; hash?: string }>(
      (resolve, reject) => {
        const metadata: Record<string, string> = {
          filename: file.name,
          filetype: file.type,
        };
        if (dir) {
          metadata.dir = dir;
        }
        if (hashFile) {
          metadata.hashFile = "true";
        }

        const uploadOptions: tus.UploadOptions = {
          endpoint,
          retryDelays: [0, 1000, 3000, 5000],
          metadata,
          storeFingerprintForResuming: enableCache, // 根据配置决定是否启用缓存
          onError: (error: Error) => {
            reject(error);
          },
          onProgress: (bytesUploaded: number, bytesTotal: number) => {
            onProgress?.(bytesUploaded, bytesTotal);
          },
          onSuccess: (payload?: tus.OnSuccessPayload) => {
            try {
              let responseData: { name: string; url: string; hash?: string };
              if (payload?.lastResponse) {
                const fileUrl = payload.lastResponse.getHeader("X-File-URL");
                const fileHash = payload.lastResponse.getHeader("X-File-Hash");
                if (fileUrl) {
                  responseData = {
                    name: file.name,
                    url: fileUrl,
                    hash: fileHash || undefined,
                  };
                } else {
                  const responseBody = payload.lastResponse.getBody();
                  if (!responseBody) {
                    throw new Error("empty response body");
                  }
                  responseData = JSON.parse(responseBody) as {
                    name: string;
                    url: string;
                    hash?: string;
                  };
                }
              } else {
                throw new Error("empty response");
              }
              resolve(responseData);
            } catch (error) {
              reject(new Error("Failed to parse upload response"));
            }
          },
        };

        const upload = new tus.Upload(file, uploadOptions);

        if (resume) {
          upload
            .findPreviousUploads()
            .then((previousUploads) => {
              // 循环检查所有 previousUploads，找到 metadata 匹配的续传
              let matchedUpload = null;
              for (const previousUpload of previousUploads) {
                const previousMetadata = previousUpload.metadata || {};
                const metadataMatches =
                  JSON.stringify(metadata) === JSON.stringify(previousMetadata);

                if (metadataMatches) {
                  matchedUpload = previousUpload;
                  break;
                }
              }

              // 如果找到匹配的上传则续传
              if (matchedUpload) {
                upload.resumeFromPreviousUpload(matchedUpload);
              }

              upload.start();
            })
            .catch(() => {
              upload.start();
            });
        } else {
          upload.start();
        }
      },
    );
  };

  if (autoResume) {
    return doUpload(true).catch(() => doUpload(false));
  } else {
    return doUpload(false);
  }
};
