import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormInput } from "@/components/forms/input/form-input";
import { FormUpload } from "@/components/forms/upload/form-upload";

import { useApplication } from "./use-application";

export function ApplicationDownload() {
  const {
    form: { control },
  } = useApplication();

  return (
    <div className="space-y-3">
      <FormUpload
        name="download"
        control={control}
        label="二维码图片 (建议尺寸 100*100)"
        accept="image/*"
        mode="media"
        dir={uploadPaths.officialWebsite.application.download}
        listType="media"
        maxFiles={1}
        uploadInputClassName="w-[80px] h-[80px] rounded"
        uploadItemPreviewClassName="w-[80px] h-[80px] rounded"
        uploadItemClassName="w-[80px] h-[80px] rounded"
        fileThumbnailClassName="w-[80px] h-[80px] rounded"
        overlayClassName="w-[80px] h-[80px] rounded"
      />
      <FormInput
        name="androidUrl"
        control={control}
        label="android 下载地址"
        placeholder="请输入"
        classNames={{ wrapper: "max-w-100" }}
      />
      <FormInput
        name="iosUrl"
        control={control}
        label="APP store 下载地址"
        placeholder="请输入"
        classNames={{ wrapper: "max-w-100" }}
      />
    </div>
  );
}
