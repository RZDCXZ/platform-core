import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormUpload } from "@/components/forms/upload/form-upload";

import { useBubblePal } from "./use-bubblepal";

export function BubblePalVideo() {
  const {
    form: { control },
  } = useBubblePal();

  return (
    <FormUpload
      name="videoUrl"
      control={control}
      label="播放视频"
      accept="video/*"
      mode="media"
      dir={uploadPaths.officialWebsite.bubblepal.videoUrl}
      listType="media"
      maxFiles={1}
      uploadInputClassName="w-36 h-20 rounded"
      uploadItemPreviewClassName="w-36 h-20 rounded"
      uploadItemClassName="w-36 h-20 rounded"
      fileThumbnailClassName="w-36 h-20 rounded"
      overlayClassName="w-36 h-20 rounded"
    />
  );
}
