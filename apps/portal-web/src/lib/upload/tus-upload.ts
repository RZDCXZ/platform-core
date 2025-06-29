import * as tus from "tus-js-client";

export interface TusUploadOptions {
  file: File;
  dir?: string;
  hashFile?: boolean;
  onProgress?: (bytesUploaded: number, bytesTotal: number) => void;
  autoResume?: boolean;
}

export const uploadFileWithTus = (
  options: TusUploadOptions,
): Promise<{ name: string; url: string; hash?: string }> => {
  const { autoResume = true, hashFile = true, ...rest } = options;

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
          endpoint: "/api/tus-upload",
          retryDelays: [0, 1000, 3000, 5000],
          metadata,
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
            } catch (parseError) {
              reject(new Error("Failed to parse upload response"));
            }
          },
        };

        const upload = new tus.Upload(file, uploadOptions);

        if (resume) {
          upload
            .findPreviousUploads()
            .then((previousUploads) => {
              if (previousUploads.length) {
                upload.resumeFromPreviousUpload(previousUploads[0]);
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
