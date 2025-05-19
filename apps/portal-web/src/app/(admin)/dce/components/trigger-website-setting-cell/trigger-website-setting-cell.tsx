"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormLabel } from "@repo/ui/form";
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
import { FormItem } from "@/components/edit-form";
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
      label: "头像",
      field: "avatar",
      mediaAssets: setting?.h201?.avatar || {},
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
      label: "头像",
      field: "avatar",
      mediaAssets: setting?.h201?.avatar || {},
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
      avatar: setting?.h201?.avatar || {},
      signature: setting?.h201?.signature || {},
    },
  });

  const [formKey, setFormKey] = useState(0);
  const form = useForm<TriggerWebsiteSettingsSchemaType>({
    resolver: zodResolver(triggerWebsiteSettingsSchema),
    defaultValues: {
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
          <FormItem>
            <MediaAssetsEdit
              mediaAssets={mediaAssets}
              control={assetsControl}
              setValue={setAssetsValue}
              dir="portal/character"
            />
          </FormItem>
          <FormItem>
            <FormLabel htmlFor="h201AudioUrl" title="展示音频" />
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
            />
          </FormItem>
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
