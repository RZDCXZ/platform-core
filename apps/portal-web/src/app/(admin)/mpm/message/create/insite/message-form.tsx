"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createMessageAction } from "@/app/(admin)/mpm/message/action";
import { InsiteMessageContentSection } from "@/app/(admin)/mpm/message/components/insite/message-content-section";
import {
  createInsiteMessageSchema,
  CreateInsiteMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/insite/schema";
import { MessageActions } from "@/app/(admin)/mpm/message/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/components/message-form-layout";
import { Form } from "@/components/ui/form";
import { CreateMessageDto, toRecipient } from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface InsiteMessageFormProps {
  projectId?: string;
}

type CreateInsiteMessageFormData = Omit<
  CreateMessageDto,
  "projectId" | "recipient" | "scheduledAt" | "expiresAt"
> & {
  recipient: string;
  publish: boolean;
  scheduledAt?: Date | null;
  expiresAt?: Date | null;
};

export function InsiteMessageForm({ projectId }: InsiteMessageFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateInsiteMessageSchemaType>({
    resolver: zodResolver(createInsiteMessageSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      publish: false,
      title: "",
      tags: [],
      recipient: "all",
      channelConfig: [
        {
          channelType: "INSITE",
          language: "zh",
          title: "",
          content: "",
          html: "",
          markdown: "",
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

  const onCreate = async (data: CreateInsiteMessageFormData) => {
    if (!projectId) {
      toaster.error("请先设置消息所属项目");
      return;
    }

    const { recipient, scheduledAt, expiresAt, ...rest } = data;
    const result = await createMessageAction({
      ...rest,
      scheduledAt: scheduledAt ?? undefined,
      expiresAt: expiresAt ?? undefined,
      recipient: toRecipient(recipient),
      projectId,
    });
    if (result.success) {
      toaster.success("应用内消息创建成功");
      router.push(routes.apps.mpm.message.index.path);
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateInsiteMessageSchemaType, {
              message,
            });
          }
        });
      } else {
        toaster.error(result.message || "应用内消息创建失败");
      }
    }
  };

  const onCancel = () => {
    router.back();
  };

  return (
    <Form {...form}>
      <MessageFormLayout
        title="新建应用内消息"
        leftPanel={
          <MessageBasicSection control={form.control} projectId={projectId} />
        }
        rightPanel={<InsiteMessageContentSection control={form.control} />}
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
