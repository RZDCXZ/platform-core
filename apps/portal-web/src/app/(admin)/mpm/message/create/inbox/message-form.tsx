"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createMessageAction } from "@/app/(admin)/mpm/message/action";
import { InboxMessageContentSection } from "@/app/(admin)/mpm/message/components/inbox/message-content-section";
import {
  createInboxMessageSchema,
  CreateInboxMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/inbox/schema";
import { MessageActions } from "@/app/(admin)/mpm/message/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/components/message-form-layout";
import { withKey } from "@/app/(admin)/mpm/utils";
import { Form } from "@/components/ui/form";
import { CreateMessageDto, toRecipient } from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface InboxMessageFormProps {
  projectId?: string;
  projectKey?: string;
}

type CreateInboxMessageFormData = Omit<
  CreateMessageDto,
  "projectId" | "recipient" | "scheduledAt" | "expiresAt"
> & {
  recipient: string;
  publish: boolean;
  scheduledAt?: Date | null;
  expiresAt?: Date | null;
};

export function InboxMessageForm({
  projectId,
  projectKey,
}: InboxMessageFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateInboxMessageSchemaType>({
    resolver: zodResolver(createInboxMessageSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      publish: false,
      title: "",
      tags: [],
      recipient: "all",
      channelConfig: [
        {
          channelType: "INBOX",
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

  const onCreate = async (data: CreateInboxMessageFormData) => {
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
      router.push(
        withKey(routes.apps.mpm.message.index.path, projectKey),
      );
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateInboxMessageSchemaType, {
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
        rightPanel={<InboxMessageContentSection control={form.control} />}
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
