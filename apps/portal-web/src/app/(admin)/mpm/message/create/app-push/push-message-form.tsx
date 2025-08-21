"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createMessageAction } from "@/app/(admin)/mpm/message/action";
import { MessageActions } from "@/app/(admin)/mpm/message/create/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/create/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/create/components/message-form-layout";
import { Form } from "@/components/ui/form";
import { CreateMessageDto, toRecipient } from "@/features/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import { MessageContentSection } from "./message-content-section";
import { createMessageSchema, CreateMessageSchemaType } from "./schema";

interface PushMessageFormProps {
  projectId?: string;
}

type CreateMessageFormData = Omit<
  CreateMessageDto,
  "projectId" | "recipient"
> & {
  recipient: string;
  publish: boolean;
};

export function PushMessageForm({ projectId }: PushMessageFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateMessageSchemaType>({
    resolver: zodResolver(createMessageSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      publish: false,
      title: "",
      tags: [],
      recipient: "all",
      channelConfig: [
        {
          channelType: "APPPUSH",
          language: "zh",
          title: "",
          content: "",
          action: undefined,
          actionContent: "",
        },
      ],
    },
  });

  const handlePublish = () => {
    form.setValue("publish", true);
    form.handleSubmit((data) => onCreate(data))();
  };

  const handleSaveDraft = () => {
    form.setValue("publish", false);
    form.handleSubmit((data) => onCreate(data))();
  };

  const onCreate = async (data: CreateMessageFormData) => {
    if (!projectId) {
      toaster.error("请先设置消息所属项目");
      return;
    }

    const { recipient, ...rest } = data;
    const result = await createMessageAction({
      ...rest,
      recipient: toRecipient(recipient),
      projectId,
    });
    if (result.success) {
      toaster.success("推送通知创建成功");
      router.push(routes.apps.mpm.message.index.path);
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          form.setError(key as keyof CreateMessageSchemaType, {
            message,
          });
        });
      } else {
        toaster.error(result.message || "推送通知创建失败");
      }
    }
  };

  const onCancel = () => {
    router.back();
  };

  return (
    <Form {...form}>
      <MessageFormLayout
        title="新建推送通知"
        leftPanel={<MessageBasicSection control={form.control} />}
        rightPanel={<MessageContentSection control={form.control} />}
        actions={
          <MessageActions
            onPublish={handlePublish}
            onSaveDraft={handleSaveDraft}
            onCancel={onCancel}
            isSubmitting={form.formState.isSubmitting}
          />
        }
      />
    </Form>
  );
}
