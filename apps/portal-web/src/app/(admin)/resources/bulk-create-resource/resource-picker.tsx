"use client";

import { FileUpload } from "@/components/file-upload";
import { Card, CardContent } from "@/components/ui/card";

import { ResourceCreationState } from "./types";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourcePicker() {
  const { setStage, setResourcesTobeCreate } = useBulkCreateResource();
  return (
    <Card className="rounded border-[0.5px] p-5">
      <CardContent className="h-[500px] p-0">
        <FileUpload
          autoUpload={false}
          fileFilter={(_file, _index, files) => {
            setStage("creating");
            setResourcesTobeCreate(
              files
                .filter((item) => item instanceof File)
                .map((file) => {
                  let fileType = file.type;
                  if (!fileType) {
                    fileType = file.name.toLowerCase().endsWith(".riv")
                      ? "application/rive"
                      : "application/octet-stream";
                  }
                  return {
                    file,
                    name: file.name.split(".").slice(0, -1).join("."),
                    contentType: fileType,
                    key: "",
                    state: ResourceCreationState.WAITING,
                  };
                }),
            );
            return false;
          }}
          mode="drag"
          multiple
          uploadInputClassName="h-[500px]! !bg-opacity-0"
        />
      </CardContent>
    </Card>
  );
}

export { ResourcePicker };
