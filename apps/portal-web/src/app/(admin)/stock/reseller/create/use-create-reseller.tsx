"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createResellerWithBaseInfo } from "@/app/(admin)/stock/reseller/action";
import {
  createResellerSchema,
  type CreateResellerSchemaType,
} from "@/app/(admin)/stock/reseller/schema";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/routes";

const useHook = ({ bu }: { bu: string }) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit, setError } = useForm<CreateResellerSchemaType>(
    {
      resolver: zodResolver(createResellerSchema),
      defaultValues: {
        name: "",
        description: "",
        bu,
      },
    },
  );

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof CreateResellerSchemaType, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createResellerWithBaseInfo(data);
    if (response.success) {
      toaster.success("经销商创建成功");
      router.push(routes.apps.stock.reseller.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "经销商创建失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    control,
    onSubmit,
    handleCancel,
    isLoading,
  };
};

const [useCreateReseller, CreateResellerProvider] =
  createHookedContext(useHook);
export { CreateResellerProvider, useCreateReseller };
