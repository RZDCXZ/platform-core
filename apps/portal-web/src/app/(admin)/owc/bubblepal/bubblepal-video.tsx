import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormUploader } from "@/components/forms/upload/form-uploader";

import { useBubblePal } from "./use-bubblepal";

export function BubblePalVideo() {
  const {
    form: { control },
  } = useBubblePal();

  return (
    <FormUploader
      name="videoUrl"
      control={control}
      label="播放视频"
      accept="video/*"
      maxFiles={1}
      upload={{
        uploadDir: uploadPaths.officialWebsite.bubblepal.videoUrl,
      }}
      layout={{
        selectorConfigs: {
          media: {
            width: "144px",
            height: "80px",
          },
        },
        listConfigs: {
          fileItemMedia: {
            width: "144px",
            height: "80px",
          },
        },
      }}
    />
  );
}
