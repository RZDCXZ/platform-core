import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormInput } from "@/components/forms/input/form-input";
import { FormTextarea } from "@/components/forms/textarea/form-textarea";
import { FormUpload } from "@/components/forms/upload/form-upload";

import { useShop } from "./use-shop";

export function ShopLinks() {
  const {
    form: { control },
  } = useShop();

  return (
    <div className="space-y-3">
      <FormInput
        name="tmallUrl"
        control={control}
        label="天猫移动端链接"
        placeholder="请输入"
        classNames={{ wrapper: "max-w-100" }}
      />
      <FormUpload
        name="tmallQr"
        control={control}
        label="天猫二维码 (建议尺寸 184*200)"
        accept="image/*"
        mode="media"
        dir={uploadPaths.officialWebsite.shop.tmallQr}
        listType="media"
        maxFiles={1}
        uploadInputClassName="w-[80px] h-[87px] rounded"
        uploadItemPreviewClassName="w-[80px] h-[87px] rounded"
        uploadItemClassName="w-[80px] h-[87px] rounded"
        fileThumbnailClassName="w-[80px] h-[87px] rounded"
        overlayClassName="w-[80px] h-[87px] rounded"
      />
      <FormUpload
        name="tikTokQr"
        control={control}
        label="抖音二维码 (建议尺寸 184*200)"
        accept="image/*"
        mode="media"
        dir={uploadPaths.officialWebsite.shop.tikTokQr}
        listType="media"
        maxFiles={1}
        uploadInputClassName="w-[80px] h-[87px] rounded"
        uploadItemPreviewClassName="w-[80px] h-[87px] rounded"
        uploadItemClassName="w-[80px] h-[87px] rounded"
        fileThumbnailClassName="w-[80px] h-[87px] rounded"
        overlayClassName="w-[80px] h-[87px] rounded"
      />
      <FormTextarea
        name="tikTokCommand"
        control={control}
        label="抖音移动端口令"
        placeholder="请输入"
        rows={4}
        className="border-border focus-visible:border-border field-sizing-fixed! min-h-0! block! resize-none overflow-y-auto rounded border-[0.5px] shadow-none focus-visible:ring-0"
      />
      <FormUpload
        name="officialQr"
        control={control}
        label="Haivivi官方二维码 (建议尺寸 184*200)"
        accept="image/*"
        mode="media"
        dir={uploadPaths.officialWebsite.shop.officialQr}
        listType="media"
        maxFiles={1}
        uploadInputClassName="w-[80px] h-[87px] rounded"
        uploadItemPreviewClassName="w-[80px] h-[87px] rounded"
        uploadItemClassName="w-[80px] h-[87px] rounded"
        fileThumbnailClassName="w-[80px] h-[87px] rounded"
        overlayClassName="w-[80px] h-[87px] rounded"
      />
      <FormInput
        name="officialUrl"
        control={control}
        label="Haivivi官方移动端链接"
        placeholder="请输入"
        classNames={{ wrapper: "max-w-100" }}
      />
    </div>
  );
}
