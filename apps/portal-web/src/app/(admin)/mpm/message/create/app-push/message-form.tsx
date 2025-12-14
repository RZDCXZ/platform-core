"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createMessageAction } from "@/app/(admin)/mpm/message/action";
import { AppPushMessageContentSection } from "@/app/(admin)/mpm/message/components/app-push/message-content-section";
import {
  createAppPushMessageSchema,
  CreateMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/app-push/schema";
import { MessageActions } from "@/app/(admin)/mpm/message/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/components/message-form-layout";
import { withKey } from "@/app/(admin)/mpm/utils";
import { Form } from "@/components/ui/form";
import { CreateMessageDto, toRecipient } from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface AppPushMessageFormProps {
  projectId?: string;
  projectKey?: string;
}

type CreateMessageFormData = Omit<
  CreateMessageDto,
  "projectId" | "recipient" | "scheduledAt" | "expiresAt"
> & {
  recipient: string;
  publish: boolean;
  scheduledAt?: Date | null;
  expiresAt?: Date | null;
};

export function AppPushMessageForm({
  projectId,
  projectKey,
}: AppPushMessageFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateMessageSchemaType>({
    resolver: zodResolver(createAppPushMessageSchema),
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

    const { recipient, scheduledAt, expiresAt, ...rest } = data;
    const result = await createMessageAction({
      ...rest,
      recipient: toRecipient(recipient),
      scheduledAt: scheduledAt ?? undefined,
      expiresAt: expiresAt ?? undefined,
      projectId,
    });
    if (result.success) {
      toaster.success("推送通知创建成功");
      router.push(
        withKey(routes.apps.mpm.message.index.path, projectKey),
      );
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateMessageSchemaType, {
              message,
            });
          }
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
        leftPanel={
          <MessageBasicSection control={form.control} projectId={projectId} />
        }
        rightPanel={<AppPushMessageContentSection control={form.control} />}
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
