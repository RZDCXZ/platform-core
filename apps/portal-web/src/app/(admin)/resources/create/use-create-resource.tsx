"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { createResourceWithBaseInfo } from "@/app/(admin)/resources/action";
import type { CreateResourceSchemaType } from "@/app/(admin)/resources/schema";
import { createResourceSchema } from "@/app/(admin)/resources/schema";
import type { ResourceLabel } from "@/features/resource-label";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  labels: ResourceLabel[];
  id: string;
  initialLabelIds?: string[];
}

const useHook = ({ labels, id, initialLabelIds }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showDuplicateConfirm, setShowDuplicateConfirm] = useState(false);
  const [pendingData, setPendingData] =
    useState<CreateResourceSchemaType | null>(null);
  const labelOptions = useMemo(
    () =>
      labels
        .filter((item) => item.id)
        .map((label) => ({
          label: label.name,
          value: label.id,
          color: label.color,
        })),
    [labels],
  );

  const form = useForm<CreateResourceSchemaType>({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      name: "",
      url: "",
      partnerId: id || "",
      labelIds: initialLabelIds,
    },
  });

  const { handleSubmit, setError, setValue } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createResourceWithBaseInfo(data);
    if (response.success) {
      toaster.success("资源创建成功");
      router.push(routes.apps.resource.index.path);
    } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
      // 出现重复key错误时，显示确认对话框
      setPendingData(data);
      setShowDuplicateConfirm(true);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "资源创建失败");
    }
    setIsLoading(false);
  });

  const handleOverwrite = async () => {
    if (!pendingData) return;

    setIsLoading(true);
    setShowDuplicateConfirm(false);

    const response = await createResourceWithBaseInfo({
      ...pendingData,
      overwrite: true,
    });
    if (response.success) {
      toaster.success("资源覆盖成功");
      router.push(routes.apps.resource.index.path);
    } else {
      toaster.error(response.message || "资源覆盖失败");
    }

    setIsLoading(false);
    setPendingData(null);
  };

  const handleCancelOverwrite = () => {
    setShowDuplicateConfirm(false);
    setPendingData(null);
  };

  const handleCancel = () => {
    router.back();
  };

  return {
    setValue,
    form,
    onSubmit,
    handleCancel,
    isLoading,
    labelOptions,
    showDuplicateConfirm,
    handleOverwrite,
    handleCancelOverwrite,
    pendingData,
  };
};

const [useCreateResource, CreateResourceProvider] =
  createHookedContext(useHook);

export { CreateResourceProvider, useCreateResource };
