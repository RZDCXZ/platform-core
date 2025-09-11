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
        dir="application"
        listType="media"
        maxFiles={1}
        uploadInputClassName="w-23 h-25 rounded"
        uploadItemPreviewClassName="w-23 h-25 rounded"
        uploadItemClassName="w-23 h-25 rounded"
        fileThumbnailClassName="w-23 h-25 rounded"
        overlayClassName="w-23 h-25 rounded"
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
