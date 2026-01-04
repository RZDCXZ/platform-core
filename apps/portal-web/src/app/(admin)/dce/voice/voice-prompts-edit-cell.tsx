"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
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
import { FormTextarea } from "@/components/forms/textarea";
import { Form } from "@/components/ui/form";
import type { Voice } from "@/features/voice";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import { updateVoiceAction } from "./action";
import { editVoicePromptsInfoSchema } from "./schema";

import type { EditVoicePromptsInfoSchemaType } from "./schema";

export function VoicePromptsInfoView({
  voicePrompts,
}: {
  voicePrompts?: Voice["voicePrompts"];
}) {
  return (
    <Description>
      <DescriptionContent className="flex max-h-[calc(90vh-240px)] flex-col gap-3 overflow-y-auto p-5">
        <DescriptionItem key="1" label="欢迎语提示词">
          <div className="whitespace-pre-line">
            {voicePrompts?.hello || "--"}
          </div>
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function VoicePromptsInfoEditCell({
  id,
  voicePrompts,
  row,
  table,
  title,
}: {
  id: Voice["id"];
  voicePrompts?: Voice["voicePrompts"];
  row?: { index: number };
  table?: TableType;
  title: string;
}) {
  const [formKey, setFormKey] = useState(0);
  const form = useForm<EditVoicePromptsInfoSchemaType>({
    resolver: zodResolver(editVoicePromptsInfoSchema),
    defaultValues: {
      voicePrompts: {
        hello: voicePrompts?.hello || "",
      },
    },
  });
  const { reset, handleSubmit, formState } = form;
  const toaster = useToast();
  const router = useRouter();

  const handleUpdateVoicePromptsInfo = async ({
    id,
    voicePrompts,
  }: {
    id: Voice["id"];
    voicePrompts?: Voice["voicePrompts"];
  }) => {
    try {
      const response = await updateVoiceAction(id, {
        voicePrompts,
      });
      if (response.success) {
        toaster.success("声音列表更新成功");
      } else {
        toaster.error(response.message || "声音列表更新失败");
        router.refresh();
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleUpdate = handleSubmit(async (data) => {
    // 先更新本地表格数据
    if (table && row) {
      // 更新 voicePrompts
      table.options.meta?.updateData(
        row.index,
        "voicePrompts",
        data.voicePrompts,
      );
    }

    // 然后调用 API 更新远程数据
    await handleUpdateVoicePromptsInfo({
      id,
      voicePrompts: data.voicePrompts,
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
      classNames={{
        viewContent:
          "min-w-[460px]! max-w-[460]! min-h-[240px]! w-auto! overflow-visible",
        editContent:
          "min-w-[460px]! max-w-[460]! min-h-[240px]! w-auto! overflow-visible",
      }}
      renderEdit={() => (
        <div className="flex flex-col gap-3 p-5">
          <Form {...form}>
            <FormTextarea
              key={`${formKey}-hello`} // 强制重置
              className={cn(
                "focus:outline-0! ring-0! w-full border p-2",
                "resize-vertical overflow-y-auto",
                "max-h-[calc(90vh-240px)]",
              )}
              label="欢迎语提示词"
              name="voicePrompts.hello"
              control={form.control}
              placeholder="请输入"
            />
          </Form>
        </div>
      )}
      renderView={() => <VoicePromptsInfoView voicePrompts={voicePrompts} />}
      title={title}
    />
  );
}
