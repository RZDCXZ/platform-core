"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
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
import { FileThumbnail } from "@/components/file-viewer";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Form } from "@/components/ui/form";
import { FileTypeAlias } from "@/components/uploader/types";
import type { Character } from "@/features/character";
import { PresetLabelKey } from "@/features/resource-label";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";

import { updateCharacterAction } from "./action";
import { editCharacterAuthorInfoSchema } from "./schema";

import type { EditCharacterAuthorInfoSchemaType } from "./schema";

export function AuthorInfoView({
  designer,
  animator,
}: {
  designer?: Character["designer"];
  animator?: Character["animator"];
}) {
  return (
    <Description>
      <DescriptionContent className="flex flex-col gap-6 p-5">
        <DescriptionItem key="1" label="创作者">
          {designer?.name}
        </DescriptionItem>
        <DescriptionItem key="2" label="创作者头像">
          {designer?.avatar ? (
            <FileThumbnail
              fileUrl={designer.avatar}
              size="md"
            />
          ) : null}
        </DescriptionItem>
        <DescriptionItem key="3" label="动画作者">
          {animator?.name}
        </DescriptionItem>
        <DescriptionItem key="4" label="动画作者头像">
          {animator?.avatar ? (
            <FileThumbnail
              fileUrl={animator.avatar}
              size="md"
            />
          ) : null}
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function AuthorInfoEditCell({
  id,
  title,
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
  title: string;
}) {
  // const [formKey, setFormKey] = useState(0);
  const form = useForm<EditCharacterAuthorInfoSchemaType>({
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
  const { control, reset, handleSubmit, formState } = form;
  const toaster = useToast();

  const handleUpdateCharacterAuthorInfo = async ({
    id,
    designer,
    animator,
  }: {
    id: Character["id"];
    designer?: Character["designer"];
    animator?: Character["animator"];
  }) => {
    const response = await callActionWithIntercept(
      () => updateCharacterAction(id, {
        designer,
        animator,
      }),
      { toast: toaster }
    );

    if (!response) return;

    if (response.success) {
      toaster.success("角色列表更新成功");
    } else {
      toaster.error(response.message || "角色列表更新失败");
    }
  };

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
    // setFormKey((k) => k + 1);
    form.setValue("designer.name", designer?.name || "");
    form.setValue("designer.avatar", designer?.avatar || "");
    form.setValue("animator.name", animator?.name || "");
    form.setValue("animator.avatar", animator?.avatar || "");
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
        <div className="flex flex-col gap-6 p-5">
          <Form {...form}>
            <FormInput
              label="创作者"
              name="designer.name"
              control={form.control}
              placeholder="创作者"
            />
            <FormUploader
              accept={FileTypeAlias.IMAGE}
              name="designer.avatar"
              control={control}
              label="创作者头像"
              enableResourcePicker
              syncResource
              upload={{ uploadDir: uploadPaths.character.designer.avatar(id) }}
              resourcePickerConfig={{
                presetLabelKeys: [PresetLabelKey.AUTHOR_AVATAR],
                allowedTypes: ["image", "gif"],
              }}
            />
            <FormInput
              label="动画作者"
              name="animator.name"
              control={form.control}
              placeholder="动画作者"
            />
            <FormUploader
              accept={FileTypeAlias.IMAGE}
              name="animator.avatar"
              control={control}
              label="动画作者头像"
              enableResourcePicker
              syncResource
              upload={{ uploadDir: uploadPaths.character.animator.avatar(id) }}
              resourcePickerConfig={{
                presetLabelKeys: [PresetLabelKey.AUTHOR_AVATAR],
                allowedTypes: ["image", "gif"],
              }}
            />
          </Form>
        </div>
      )}
      renderView={() => (
        <AuthorInfoView animator={animator} designer={designer} />
      )}
      title={title}
    />
  );
}
