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
}

const useHook = ({ labels, id }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const labelOptions = useMemo(
    () =>
      labels
        .filter((item) => item.key)
        .map((label) => ({
          label: label.name,
          value: label.id,
        })),
    [labels],
  );

  const { control, handleSubmit, setError, setValue } =
    useForm<CreateResourceSchemaType>({
      resolver: zodResolver(createResourceSchema),
      defaultValues: {
        name: "",
        url: "",
        partnerId: id || "",
      },
    });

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
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "资源创建失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    setValue,
    control,
    onSubmit,
    handleCancel,
    isLoading,
    labelOptions,
  };
};

const [useCreateResource, CreateResourceProvider] =
  createHookedContext(useHook);

export { CreateResourceProvider, useCreateResource };
