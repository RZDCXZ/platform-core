"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

import { upsertAd } from "@/app/(admin)/portal-website-config/action";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import { formSchema } from "./schema";

import type { FormSchemaType } from "./schema";

interface HookProp {
  images?: string[];
}

const useHook = ({ images }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      items: images?.map((image) => ({ image })) || [{ image: "" }],
    },
  });
  const { handleSubmit, setError, control, formState, watch } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const { fields, append, remove, move, replace, prepend } =
    useFieldArray<FormSchemaType>({
      control,
      name: "items",
    });

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const response = await upsertAd(
        data.items.map((item) => item.image), // 直接使用表单中的图片数据
      );
      if (response.success) {
        toaster.success("portal 广告图片已更新");
        router.push(routes.apps.portalWebsiteConfig.ad.index.path);
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "portal 广告图片更新失败");
      }
    } finally {
      setIsLoading(false);
    }
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    formState,
    control,
    onSubmit,
    handleCancel,
    append,
    remove,
    fields,
    isLoading,
    watch,
    move,
    replace,
    prepend,
    form,
  };
};

const [useEditPortalAd, EditPortalAdProvider] = createHookedContext(useHook);
export { EditPortalAdProvider, useEditPortalAd };
