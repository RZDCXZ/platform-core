"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { updateTriggerAction } from "@/app/(admin)/dce/character/action.ts";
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
import type { Trigger } from "@/features/trigger/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils.ts";

import { editTriggerPromptsSchema, EditTriggerPromptsSchemaType } from "./schema";

export function TriggerPromptsView({
  triggerPrompts,
}: {
  triggerPrompts?: Trigger["triggerPrompts"];
}) {
  return (
    <Description>
      <DescriptionContent className="flex flex-col gap-3 p-5">
        <DescriptionItem key="1" label="欢迎语提示词">
          <div className="whitespace-pre-line">
            {triggerPrompts?.hello || "--"}
          </div>
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function TriggerPromptsEditCell({
  id,
  triggerPrompts,
  row,
  table,
  title,
}: {
  id: Trigger["id"];
  triggerPrompts?: Trigger["triggerPrompts"];
  row?: { index: number };
  table?: TableType;
  title: string;
}) {
  const [formKey, setFormKey] = useState(0);
  const form = useForm<EditTriggerPromptsSchemaType>({
    resolver: zodResolver(editTriggerPromptsSchema),
    defaultValues: {
      hello: triggerPrompts?.hello || "",
    },
  });
  const { reset, handleSubmit, formState } = form;
  const toaster = useToast();

  const handleUpdateTriggerPrompts = async ({
    id,
    triggerPrompts,
  }: {
    id: Trigger["id"];
    triggerPrompts?: Trigger["triggerPrompts"];
  }) => {
    try {
      const response = await updateTriggerAction(id, {
        triggerPrompts,
      });
      if (response.success) {
        toaster.success("触发器列表更新成功");
      } else {
        toaster.error(response.message || "触发器列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleUpdate = handleSubmit(async (data) => {
    // 先更新本地表格数据
    if (table && row) {
      // 更新 triggerPrompts
      table.options.meta?.updateData(row.index, "triggerPrompts", data);
    }

    // 然后调用 API 更新远程数据
    await handleUpdateTriggerPrompts({
      id,
      triggerPrompts: data,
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
        viewContent: "min-w-[460px]! max-w-[460]! min-h-[240]! w-auto!",
        editContent: "min-w-[460px]! max-w-[460]! min-h-[240]! w-auto! overflow-visible",
      }}
      renderEdit={() => (
        <div className="flex flex-col gap-3 p-5">
          <Form {...form}>
            <FormTextarea
              className={cn(
                "focus:outline-0! ring-0! w-full border p-2",
                "resize-vertical overflow-y-auto",
                "max-h-[calc(90vh-240px)]",
              )}
              key={`${formKey}-hello`} // 强制重置
              label="欢迎语提示词"
              name="hello"
              control={form.control}
              placeholder="请输入"
            />
          </Form>
        </div>
      )}
      renderView={() => (
        <TriggerPromptsView triggerPrompts={triggerPrompts} />
      )}
      title={title}
    />
  );
}
