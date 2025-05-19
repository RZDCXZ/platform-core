"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";

import type { EditCharacterAuthorInfoSchemaType } from "@/app/(admin)/dce/character/schema";
import { editCharacterAuthorInfoSchema } from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import {
  EditableCellCustomForm,
  type TableType,
} from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { FormUploadWithResource } from "@/components/upload-with-resource";
import type { Character } from "@/features/character";
import { PresetLabelKey } from "@/features/resource-label";

export function AuthorInfoView({
  designer,
  animator,
}: {
  designer?: Character["designer"];
  animator?: Character["animator"];
}) {
  return (
    <Description>
      <DescriptionContent>
        <DescriptionItem key="1" label="创作者">
          {designer?.name || "--"}
        </DescriptionItem>
        <DescriptionItem key="2" label="创作者头像">
          {designer?.avatar ? (
            <Image
              alt="design-avatar"
              height={64}
              src={designer.avatar}
              width={64}
            />
          ) : (
            "--"
          )}
        </DescriptionItem>
        <DescriptionItem key="3" label="动画作者">
          {animator?.name || "--"}
        </DescriptionItem>
        <DescriptionItem key="4" label="动画作者头像">
          {animator?.avatar ? (
            <Image
              alt="animator-avatar"
              height={64}
              src={animator.avatar}
              width={64}
            />
          ) : (
            "--"
          )}
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function AuthorInfoEditCell({
  id,
  designer,
  animator,
  row,
  table,
}: {
  id: Character["id"];
  designer?: Character["designer"];
  animator?: Character["animator"];
  row?: { index: number };
  table?: TableType;
}) {
  const [formKey, setFormKey] = useState(0);
  const { control, reset, handleSubmit, formState } =
    useForm<EditCharacterAuthorInfoSchemaType>({
      resolver: zodResolver(editCharacterAuthorInfoSchema),
      defaultValues: {
        designer: {
          name: designer?.name || "",
          avatar: designer?.avatar || "",
        },
        animator: {
          name: animator?.name || "",
          avatar: animator?.avatar || "",
        },
      },
    });

  const { handleUpdateCharacterAuthorInfo } = useCharacter();

  const handleUpdate = handleSubmit(async (data) => {
    // 先更新本地表格数据
    if (table && row) {
      // 更新 designer
      table.options.meta?.updateData(row.index, "designer", data.designer);
      // 更新 animator
      table.options.meta?.updateData(row.index, "animator", data.animator);
    }

    // 然后调用 API 更新远程数据
    await handleUpdateCharacterAuthorInfo({
      id,
      designer: data.designer,
      animator: data.animator,
    });
  });
  // 每次编辑时重置表单并刷新key
  const handleEdit = () => {
    reset();
    setFormKey((k) => k + 1);
  };
  return (
    <EditableCellCustomForm
      onEdit={handleEdit}
      table={table}
      onSubmit={async () => {
        await handleUpdate();
        return formState.isValid;
      }}
      renderEdit={() => (
        <FormLayout>
          <FormContainer className="gap-8">
            <FormItem>
              <FormLabel htmlFor="designerName" title="创作者" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="designerName"
                name="designer.name"
                placeholder="创作者"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="designerAvatar" title="创作者头像" />
              <FormUploadWithResource
                accept="image/*"
                key={`${formKey}-designer`} // 强制重置
                allowedResourceTypes={["image/"]} // 允许的资源类型
                control={control}
                defaultFiles={designer?.avatar ? [designer.avatar] : []}
                dir="portal/character"
                listType="media"
                mode="media"
                name="designer.avatar"
                presetLabelKeys={[PresetLabelKey.CHARACTER_DESIGNER_AVATAR]}
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="animatorName" title="动画作者" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="animatorName"
                name="animator.name"
                placeholder="动画作者"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="animatorAvatar" title="动画者头像" />
              <FormUploadWithResource
                accept="image/*"
                key={`${formKey}-animator`} // 强制重置
                allowedResourceTypes={["image/"]} // 允许的资源类型
                control={control}
                defaultFiles={animator?.avatar ? [animator.avatar] : []}
                dir="portal/character"
                listType="media"
                mode="media"
                name="animator.avatar"
                presetLabelKeys={[PresetLabelKey.CHARACTER_ANIMATOR_AVATAR]}
              />
            </FormItem>
          </FormContainer>
        </FormLayout>
      )}
      renderView={() => (
        <AuthorInfoView animator={animator} designer={designer} />
      )}
      title="作者信息"
    />
  );
}
