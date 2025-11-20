import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormInput } from "@/components/forms/input/form-input";
import { FormUploader } from "@/components/forms/upload/form-uploader";

import { useApplication } from "./use-application";

export function ApplicationDownload() {
  const {
    form: { control },
  } = useApplication();

  return (
    <div className="space-y-3">
      <FormUploader
        name="download"
        control={control}
        label="二维码图片 (建议尺寸 100*100)"
        accept="image/*"
        maxFiles={1}
        upload={{
          uploadDir: uploadPaths.officialWebsite.application.download,
        }}
        layout={{
          selectorConfigs: {
            media: {
              width: "80px",
              height: "80px",
            },
          },
          listConfigs: {
            fileItemMedia: {
              width: "80px",
              height: "80px",
            },
          },
        }}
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
