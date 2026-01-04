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
import { FormTextarea } from "@/components/forms/textarea";
import { Form } from "@/components/ui/form";
import type { ChatTopic } from "@/features/chat-topics";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import { updateChatTopicAction } from "./action";
import { editChatTopicPromptsInfoSchema } from "./schema";

import type { EditChatTopicPromptsInfoSchemaType } from "./schema";

export function ChatTopicPromptsInfoView({
  chatTopicPrompts,
}: {
  chatTopicPrompts?: ChatTopic["chatTopicPrompts"];
}) {
  return (
    <Description>
      <DescriptionContent className="flex max-h-[calc(90vh-240px)] flex-col gap-3 overflow-y-auto p-5">
        <DescriptionItem key="1" label="欢迎语提示词">
          <div className="whitespace-pre-line">
            {chatTopicPrompts?.hello || "--"}
          </div>
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function ChatTopicPromptsInfoEditCell({
  id,
  chatTopicPrompts,
  row,
  table,
  title,
}: {
  id: ChatTopic["id"];
  chatTopicPrompts?: ChatTopic["chatTopicPrompts"];
  row?: { index: number };
  table?: TableType;
  title: string;
}) {
  const [formKey, setFormKey] = useState(0);
  const form = useForm<EditChatTopicPromptsInfoSchemaType>({
    resolver: zodResolver(editChatTopicPromptsInfoSchema),
    defaultValues: {
      chatTopicPrompts: {
        hello: chatTopicPrompts?.hello || "",
      },
    },
  });
  const { reset, handleSubmit, formState } = form;
  const toaster = useToast();

  const handleUpdateChatTopicPromptsInfo = async ({
    id,
    chatTopicPrompts,
  }: {
    id: ChatTopic["id"];
    chatTopicPrompts?: ChatTopic["chatTopicPrompts"];
  }) => {
    try {
      const response = await updateChatTopicAction(id, {
        chatTopicPrompts,
      });
      if (response.success) {
        toaster.success("聊天主题列表更新成功");
      } else {
        toaster.error(response.message || "聊天主题列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleUpdate = handleSubmit(async (data) => {
    // 先更新本地表格数据
    if (table && row) {
      // 更新 chatTopicPrompts
      table.options.meta?.updateData(
        row.index,
        "chatTopicPrompts",
        data.chatTopicPrompts,
      );
    }

    // 然后调用 API 更新远程数据
    await handleUpdateChatTopicPromptsInfo({
      id,
      chatTopicPrompts: data.chatTopicPrompts,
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
              name="chatTopicPrompts.hello"
              control={form.control}
              placeholder="请输入"
            />
          </Form>
        </div>
      )}
      renderView={() => (
        <ChatTopicPromptsInfoView chatTopicPrompts={chatTopicPrompts} />
      )}
      title={title}
    />
  );
}

