"use client";

import { FileUpload } from "@/components/file-upload";

import { ResourceCreationState } from "./types";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourcePicker() {
  const { setStage, setResourcesTobeCreate } = useBulkCreateResource();
  return (
    <div>
      <FileUpload
        autoUpload={false}
        fileFilter={(_file, _index, files) => {
          setStage("creating");
          setResourcesTobeCreate(
            files
              .filter((item) => item instanceof File)
              .map((file) => ({
                file,
                name: file.name,
                contentType: file.type,
                key: "",
                state: ResourceCreationState.WAITING,
              })),
          );
          return false;
        }}
        mode="drag"
        multiple
        uploadInputClassName="h-[500px]! !bg-opacity-0"
      />
    </div>
  );
}

export { ResourcePicker };
