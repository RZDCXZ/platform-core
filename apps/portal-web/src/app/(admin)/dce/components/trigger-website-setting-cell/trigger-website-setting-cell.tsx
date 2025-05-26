"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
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
import { Form } from "@/components/ui/form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import {
  MediaAssetsEdit,
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { type TriggerWebsiteSettings } from "@/features/trigger";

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
      label: "角色",
      field: "character",
      mediaAssets: setting?.h201?.character || {},
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h201?.signature || {},
    },
  ];
  return (
    <Description>
      <DescriptionContent>
        <MediaAssetsView mediaAssets={mediaAssets} />
        <DescriptionItem label="展示音频">
          {setting?.h201?.audioUrl ? (
            <FilePreview file={setting.h201.audioUrl} />
          ) : null}
        </DescriptionItem>
        <DescriptionItem label="购买链接">
          {setting?.h201?.buyLink ?? "--"}
        </DescriptionItem>
        <DescriptionItem label="跳转链接">
          {setting?.redirectTo ?? "--"}
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function TriggerWebsiteSettingEditCell({
  id,
  setting,
  table,
}: {
  id: string;
  setting?: TriggerWebsiteSettings;
  table?: TableType;
}) {
  const mediaAssets = [
    {
      label: "角色",
      field: "character",
      mediaAssets: setting?.h201?.character || {},
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h201?.signature || {},
    },
  ];
  const { handleUpdateWebsiteSettingInfo } = useTrigger();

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
      type: setting?.type,
      h201: {
        audioUrl: setting?.h201?.audioUrl,
        buyLink: setting?.h201?.buyLink,
      },
      redirectTo: setting?.redirectTo,
    },
  });

  const { control, handleSubmit, reset, formState } = form;

  const handleUpdate = handleSubmit(async (data) => {
    const assetsValues = getAssetsValue();
    const dto: TriggerWebsiteSettings = {
      type: data.type,
      ...(data.h201 && {
        h201: {
          ...data.h201,
          ...assetsValues,
          audioUrl: data.h201.audioUrl || undefined,
        },
      }),
      redirectTo: data.redirectTo,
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
      renderEdit={() => (
        <Form {...form}>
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
            label="展示音频"
          />
          <FormInput
            label="购买链接"
            name="h201.buyLink"
            control={form.control}
            placeholder="请输入"
          />
          <FormInput
            label="跳转链接"
            name="redirectTo"
            control={form.control}
            placeholder="请输入"
          />
        </Form>
      )}
    />
  );
}
