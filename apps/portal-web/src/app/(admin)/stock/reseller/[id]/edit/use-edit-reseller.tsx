"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { updateResellerById } from "@/app/(admin)/stock/reseller/action";
import type { EditResellerSchemaType } from "@/app/(admin)/stock/reseller/schema";
import { editResellerSchema } from "@/app/(admin)/stock/reseller/schema";
import type { Reseller } from "@/features/reseller";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/routes";

interface HookProp {
  reseller: Reseller;
}
const useHook = ({ reseller }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { control, handleSubmit, setError, formState } =
    useForm<EditResellerSchemaType>({
      resolver: zodResolver(editResellerSchema),
      defaultValues: {
        name: reseller.name,
        description: reseller.description,
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof EditResellerSchemaType, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await updateResellerById(reseller.id, data);
    if (response.success) {
      toaster.success("经销商已更新");
      router.push(routes.apps.stock.reseller.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "经销商更新失败");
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
    formState,
  };
};

const [useEditReseller, EditResellerProvider] = createHookedContext(useHook);
export { EditResellerProvider, useEditReseller };
