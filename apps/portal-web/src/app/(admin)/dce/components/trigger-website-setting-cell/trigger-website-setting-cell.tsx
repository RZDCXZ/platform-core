"use client";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import {
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { PresetLabelKey } from "@/features/resource-label";
import {
  toTriggerWebsiteTypeLabel,
  type TriggerWebsiteSettings,
} from "@/features/trigger";

export function TriggerWebsiteSettingView({
  setting,
}: {
  setting?: TriggerWebsiteSettings;
}) {
  const mediaAssets = [
    {
      label: "头像",
      field: "character",
      mediaAssets: setting?.h200?.character || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_CHARACTER],
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h200?.signature || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_SIGNATURE],
    },
  ];
  return !setting ? (
    <span className="text-muted-foreground flex h-full w-full items-center justify-center text-sm leading-5">
      暂无数据
    </span>
  ) : (
    <Description className="px-5 pb-3 pt-4">
      <DescriptionContent>
        <DescriptionItem label="打开网页">
          {toTriggerWebsiteTypeLabel(setting.type)}
        </DescriptionItem>
        {setting.type === "H200" ? (
          <>
            <MediaAssetsView mediaAssets={mediaAssets} />
            <DescriptionItem label="展示音频">
              {setting.h200?.audioUrl ? (
                <FilePreview file={setting.h200.audioUrl} />
              ) : null}
            </DescriptionItem>
            <DescriptionItem label="购买链接">
              {setting.h200?.buyLink ?? "--"}
            </DescriptionItem>
          </>
        ) : (
          <DescriptionItem label="跳转链接">
            {setting.redirectTo ?? "--"}
          </DescriptionItem>
        )}
      </DescriptionContent>
    </Description>
  );
}
