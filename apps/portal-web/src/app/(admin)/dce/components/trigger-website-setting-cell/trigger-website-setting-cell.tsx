"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { getTriggerAction } from "@/app/(admin)/dce/action";
import {
  EditableCellCustomForm,
  type TableType,
} from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { FormInput } from "@/components/forms/input";
import { FormRadioGroup } from "@/components/forms/radio-group";
import { Spin } from "@/components/loading";
import { Form } from "@/components/ui/form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import {
  MediaAssetsEdit,
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { PresetLabelKey } from "@/features/resource-label";
import {
  toTriggerWebsiteTypeLabel,
  triggerWebsiteTypeUiList,
  type Trigger,
  type TriggerWebsiteSettings,
} from "@/features/trigger";

import {
  triggerMediaAssetsSchema,
  triggerWebsiteSettingsSchema,
  type TriggerWebsiteSettingsSchemaType,
} from "./schema";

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

export function TriggerWebsiteSettingEditCellOld({
  id,
  table,
  handleUpdateWebsiteSettingInfo,
}: {
  id: string;
  table?: TableType;
  handleUpdateWebsiteSettingInfo: (params: {
    id: Trigger["id"];
    setting: TriggerWebsiteSettings;
  }) => Promise<void>;
}) {
  const [setting, setSetting] = useState<TriggerWebsiteSettings | undefined>(
    undefined,
  );
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    getTriggerAction(id).then((res) => {
      setSetting(res.data?.websiteSettings);
      setLoading(false);
    });
  }, [id]);
  const mediaAssets = [
    {
      label: "头像",
      field: "character",
      mediaAssets: setting?.h200?.character || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_CHARACTER],
      dir: uploadPaths.trigger.h200.mediaAsset.character(id),
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h200?.signature || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_SIGNATURE],
      dir: uploadPaths.trigger.h200.mediaAsset.signature(id),
    },
  ];

  const {
    control: assetsControl,
    formState: assetsFormState,
    setValue: setAssetsValue,
    getValues: getAssetsValue,
  } = useForm({
    resolver: zodResolver(triggerMediaAssetsSchema),
    defaultValues: {
      character: setting?.h200?.character || {},
      signature: setting?.h200?.signature || {},
    },
  });

  const [formKey, setFormKey] = useState(0);
  const form = useForm<TriggerWebsiteSettingsSchemaType>({
    resolver: zodResolver(triggerWebsiteSettingsSchema),
    defaultValues: {
      type: setting?.type ?? "H200",
      h200: {
        audioUrl: setting?.h200?.audioUrl,
        buyLink: setting?.h200?.buyLink,
      },
      redirectTo: setting?.redirectTo ?? "",
    },
  });

  const { control, handleSubmit, reset, formState, watch } = form;

  const handleUpdate = handleSubmit(async (data) => {
    const assetsValues = getAssetsValue();
    const h200 =
      data.type === "H200" && data.h200
        ? {
            ...data.h200,
            ...assetsValues,
            audioUrl: data.h200.audioUrl || undefined,
            buyLink: data.h200.buyLink || undefined,
          }
        : undefined;
    const redirectTo = data.type === "REDIRECT" ? data.redirectTo : "";
    const dto: TriggerWebsiteSettings = {
      type: data.type,
      h200,
      redirectTo,
    };
    await handleUpdateWebsiteSettingInfo({
      id,
      setting: dto,
    });
  });
  // 每次编辑时重置表单并刷新key
  const handleEdit = () => {
    reset();
    setFormKey((k) => k + 1);
  };
  return (
    <Spin spinning={loading}>
      <EditableCellCustomForm
        table={table}
        onEdit={handleEdit}
        title="触发弹出页内容"
        renderView={() => <TriggerWebsiteSettingView setting={setting} />}
        onSubmit={async () => {
          await handleUpdate();
          return formState.isValid && assetsFormState.isValid;
        }}
        classNames={{
          viewContent: "min-w-[460px]! min-h-[200px]! w-auto!",
          editContent: "",
        }}
        renderEdit={() => (
          <div className="flex flex-col gap-6 p-5">
            <Form {...form}>
              <FormRadioGroup
                items={triggerWebsiteTypeUiList}
                label="打开网页"
                name="type"
                control={form.control}
              />
              {watch("type") === "H200" ? (
                <>
                  <MediaAssetsEdit
                    mediaAssets={mediaAssets}
                    control={assetsControl}
                    setValue={setAssetsValue}
                    dir={uploadPaths.common.resource}
                  />
                  <FormUploadWithResource
                    accept="audio/*"
                    key={`${formKey}-audio`} // 强制重置
                    allowedResourceTypes={["audio"]} // 允许的资源类型
                    control={control}
                    defaultFiles={
                      setting?.h200?.audioUrl ? [setting.h200.audioUrl] : []
                    }
                    dir={uploadPaths.trigger.h200.audioUrl(id)}
                    listType="media"
                    mode="media"
                    name="h200.audioUrl"
                    presetLabelKeys={[PresetLabelKey.TRIGGER_H200_AUDIO]}
                    syncResource
                    label="展示音频"
                  />
                  <FormInput
                    label="购买链接"
                    name="h200.buyLink"
                    control={form.control}
                    placeholder="请输入"
                  />
                </>
              ) : (
                <FormInput
                  label="跳转链接"
                  name="redirectTo"
                  control={form.control}
                  placeholder="请输入"
                />
              )}
            </Form>
          </div>
        )}
      />
    </Spin>
  );
}
