"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Uploader } from "@/components/uploader";

import { ResourceCreationState } from "./types";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourcePicker() {
  const { setStage, setResourcesTobeCreate } = useBulkCreateResource();
  return (
    <Card className="rounded border-[0.5px] p-5">
      <CardContent className="h-[500px] p-0">
        <Uploader
          multiple
          layout={{
            selector: "drag-drop",
          }}
          upload={{
            autoUpload: false,
          }}
          context={{
            callbacks: {
              onBatchAdd: (files) => {
                setResourcesTobeCreate(
                  files
                    .filter((item) => item.file)
                    .map((item) => {
                      return {
                        file: item.file!,
                        name: item.nameWithoutExtension,
                        contentType: item.type,
                        key: "",
                        state: ResourceCreationState.WAITING,
                      };
                    }),
                );
                setStage("creating");
              },
            },
          }}
        />
      </CardContent>
    </Card>
  );
}

export { ResourcePicker };
