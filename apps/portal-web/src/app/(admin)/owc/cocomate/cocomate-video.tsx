import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormUpload } from "@/components/forms/upload/form-upload";

import { useCocomate } from "./use-cocomate";

export function CocomateVideo() {
  const {
    form: { control },
  } = useCocomate();

  return (
    <FormUpload
      name="videoUrl"
      control={control}
      label="播放视频"
      accept="video/*"
      mode="media"
      dir={uploadPaths.officialWebsite.cocomate.videoUrl}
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
