"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { createPartnerWithBaseInfo } from "@/app/(admin)/partners/action";
import type { CreatePartnerSchemaType } from "@/app/(admin)/partners/schema";
import { createPartnerSchema } from "@/app/(admin)/partners/schema";
import type { Namespace } from "@/features/namespace";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  scopes: Namespace[];
}

const useHook = ({ scopes }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const scopeOptions = useMemo(
    () =>
      scopes.map((scope) => ({
        label: scope.name,
        value: scope.key,
      })),
    [scopes],
  );

  const form = useForm<CreatePartnerSchemaType>({
    resolver: zodResolver(createPartnerSchema),
    defaultValues: {
      name: "",
      loginEmailDomain: "",
      loginNsKey: "",
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createPartnerWithBaseInfo(data);
    if (response.success) {
      toaster.success("合作伙伴创建成功");
      router.push(routes.apps.partner.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "合作伙伴创建失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    form,
    onSubmit,
    handleCancel,
    isLoading,
    scopeOptions,
  };
};

const [useCreatePartner, CreatePartnerProvider] = createHookedContext(useHook);
export { CreatePartnerProvider, useCreatePartner };
