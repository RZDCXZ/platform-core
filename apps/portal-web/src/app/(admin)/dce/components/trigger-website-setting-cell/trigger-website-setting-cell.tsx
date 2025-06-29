"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
import { Form } from "@/components/ui/form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import {
  MediaAssetsEdit,
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { PresetLabelKey } from "@/features/resource-label";
import {
  toTriggerWebsiteTypeLabel,
  type Trigger,
  triggerWebsiteTypeUiList,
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
      mediaAssets: setting?.h201?.character || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H201_CHARACTER],
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h201?.signature || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H201_SIGNATURE],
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
        {setting.type === "H201" ? (
          <>
            <MediaAssetsView mediaAssets={mediaAssets} />
            <DescriptionItem label="展示音频">
              {setting.h201?.audioUrl ? (
                <FilePreview file={setting.h201.audioUrl} />
              ) : null}
            </DescriptionItem>
            <DescriptionItem label="购买链接">
              {setting.h201?.buyLink ?? "--"}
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

export function TriggerWebsiteSettingEditCell({
  id,
  setting,
  table,
  handleUpdateWebsiteSettingInfo,
}: {
  id: string;
  setting?: TriggerWebsiteSettings;
  table?: TableType;
  handleUpdateWebsiteSettingInfo: (params: {
    id: Trigger["id"];
    setting: TriggerWebsiteSettings;
  }) => Promise<void>;
}) {
  const mediaAssets = [
    {
      label: "头像",
      field: "character",
      mediaAssets: setting?.h201?.character || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H201_CHARACTER],
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h201?.signature || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H201_SIGNATURE],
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
      character: setting?.h201?.character || {},
      signature: setting?.h201?.signature || {},
    },
  });

  const [formKey, setFormKey] = useState(0);
  const form = useForm<TriggerWebsiteSettingsSchemaType>({
    resolver: zodResolver(triggerWebsiteSettingsSchema),
    defaultValues: {
      type: setting?.type ?? "H201",
      h201: {
        audioUrl: setting?.h201?.audioUrl,
        buyLink: setting?.h201?.buyLink,
      },
      redirectTo: setting?.redirectTo ?? "",
    },
  });

  const { control, handleSubmit, reset, formState, watch } = form;

  const handleUpdate = handleSubmit(async (data) => {
    const assetsValues = getAssetsValue();
    const h201 =
      data.type === "H201" && data.h201
        ? {
            ...data.h201,
            ...assetsValues,
            audioUrl: data.h201.audioUrl || undefined,
            buyLink: data.h201.buyLink || undefined,
          }
        : undefined;
    const redirectTo = data.type === "REDIRECT" ? data.redirectTo : "";
    const dto: TriggerWebsiteSettings = {
      type: data.type,
      h201,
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
            {watch("type") === "H201" ? (
              <>
                <MediaAssetsEdit
                  mediaAssets={mediaAssets}
                  control={assetsControl}
                  setValue={setAssetsValue}
                  dir="portal/character"
                />
                <FormUploadWithResource
                  accept="audio/*"
                  key={`${formKey}-audio`} // 强制重置
                  allowedResourceTypes={["audio/"]} // 允许的资源类型
                  control={control}
                  defaultFiles={
                    setting?.h201?.audioUrl ? [setting.h201.audioUrl] : []
                  }
                  dir="portal/character"
                  listType="media"
                  mode="media"
                  name="h201.audioUrl"
                  presetLabelKeys={[PresetLabelKey.TRIGGER_H201_AUDIO]}
                  syncResource
                  label="展示音频"
                />
                <FormInput
                  label="购买链接"
                  name="h201.buyLink"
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
  );
}
