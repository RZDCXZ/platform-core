"use client";
import {
  formDataToMediaAssets,
  getMediaAssetsColumns,
  mediaAssetsToFormData,
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { TriggerWebsiteSettings } from "@/features/trigger";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";
import { FilePreview } from "@repo/ui/file-preview";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import { DataTable, EditableCellCustomForm } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { useForm } from "react-hook-form";
import {
  triggerMediaAssetsSchema,
  triggerWebsiteSettingsSchema,
  TriggerWebsiteSettingsSchemaType,
} from "@/app/(admin)/dce/chat-topic/schema";
import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { useState } from "react";

const fields = [
  { type: "头像", field: "avatar" },
  { type: "签名", field: "signature" },
];

const toMediaAssets = (setting?: TriggerWebsiteSettings) => ({
  avatar: setting?.h201?.avatar,
  signature: setting?.h201?.signature,
});

export function TriggerWebsiteSettingView({
  setting,
}: {
  setting?: TriggerWebsiteSettings;
}) {
  const assets = toMediaAssets(setting);
  return (
    <>
      <Description>
        <DescriptionContent>
          <MediaAssetsView fields={fields} mediaAssets={assets} />
          <DescriptionItem label="展示音频">
            {setting?.h201?.audioUrl ? (
              <FilePreview file={setting?.h201?.audioUrl} />
            ) : (
              <></>
            )}
          </DescriptionItem>
          <DescriptionItem label="购买链接">
            {setting?.h201?.buyLink ?? "--"}
          </DescriptionItem>
          <DescriptionItem label="跳转链接">
            {setting?.redirectTo ?? "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </>
  );
}

export function TriggerWebsiteSettingEditCell({
  id,
  setting,
}: {
  id: string;
  setting?: TriggerWebsiteSettings;
}) {
  const assets = toMediaAssets(setting);
  const { handleUpdateWebsiteSettingInfo } = useTrigger();

  const {
    control: assetsControl,
    formState: assetsFormState,
    setValue: setAssetsValue,
    getValues: getAssetsValue,
  } = useForm({
    resolver: zodResolver(triggerMediaAssetsSchema),
    defaultValues: mediaAssetsToFormData(triggerMediaAssetsSchema, assets),
  });
  const assetsColumns = getMediaAssetsColumns(
    assetsControl,
    setAssetsValue,
    assets,
  );
  const [formKey, setFormKey] = useState(0);
  const { control, handleSubmit, reset, formState } =
    useForm<TriggerWebsiteSettingsSchemaType>({
      resolver: zodResolver(triggerWebsiteSettingsSchema),
      defaultValues: {
        h201: {
          audioUrl: setting?.h201?.audioUrl,
          buyLink: setting?.h201?.buyLink,
        },
        redirectTo: setting?.redirectTo,
      },
    });

  const handleUpdate = handleSubmit(async (data) => {
    const assetsValues = formDataToMediaAssets(
      triggerMediaAssetsSchema,
      getAssetsValue(),
    );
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
    await handleUpdateWebsiteSettingInfo({ id, setting: dto });
  });
  // 每次编辑时重置表单并刷新key
  const handleEdit = () => {
    reset();
    setFormKey((k) => k + 1);
  };
  return (
    <EditableCellCustomForm
      onEdit={handleEdit}
      title="触发弹出页内容"
      renderView={() => <TriggerWebsiteSettingView setting={setting} />}
      onSubmit={async () => {
        await handleUpdate();
        return formState.isValid && assetsFormState.isValid;
      }}
      renderEdit={() => (
        <FormLayout>
          <FormContainer className="gap-8">
            <FormItem>
              <DataTable
                className="!overflow-hidden"
                columns={assetsColumns}
                data={fields}
                showPagination={false}
                allowScroll={false}
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="h201AudioUrl" title="展示音频" />
              <FormUploadWithResource
                accept="audio/*"
                key={formKey + "-designer"} // 强制重置
                allowedResourceTypes={["audio/"]} // 允许的资源类型
                control={control}
                defaultFiles={
                  setting?.h201?.audioUrl ? [setting?.h201?.audioUrl] : []
                }
                dir="portal/chat-topic"
                listType="media"
                mode="media"
                name="h201.audioUrl"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="h201BuyLink" title="购买链接" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="h201BuyLink"
                name="h201.buyLink"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="redirectTo" title="跳转链接" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="redirectTo"
                name="redirectTo"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
          </FormContainer>
        </FormLayout>
      )}
    />
  );
}
