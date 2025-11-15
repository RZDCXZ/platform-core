"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { get } from "lodash";

import { useManualUploader } from "@/components/uploader";
import { createMd5Processor } from "@/components/uploader/processors";

import { ResourcePicker } from "./resource-picker";
import { ResourceTable } from "./resource-table";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function BulkCreateResource() {
  const { stage, handleCreateReource } = useBulkCreateResource();
  const { useUploader, Provider } = useManualUploader({
    maxFiles: Infinity,
    upload: {
      uploadDir: uploadPaths.resource.url(),
    },
    context: {
      callbacks: {
        onSuccess: (fileInfo) => {
          console.log("上传成功:", fileInfo);
          const { url, metadata } = fileInfo;
          const index = get(metadata, "userData.rowIndex", -1) as number;
          const md5 = get(metadata, "md5.md5", "") as string;
          if (index !== -1) {
            handleCreateReource(url || "", md5, index);
          }
        }
      },
      processorConfig: {
        processors: [
          createMd5Processor(),
        ],
      }
    }
  });
  if (stage === "creating") {
    return (
      <Provider>
        <ResourceTable useUploader={useUploader} />
      </Provider>
    );
  }
  return <ResourcePicker />;
}

export { BulkCreateResource };
