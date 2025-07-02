"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { lodash } from "@repo/ts-utils/lodash";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { updqatePartnerById } from "@/app/(admin)/partners/action";
import type { EditPartnerSchemaType } from "@/app/(admin)/partners/schema";
import { editPartnerSchema } from "@/app/(admin)/partners/schema";
import type { Namespace } from "@/features/namespace";
import type { Partner } from "@/features/partner";
import type { Product } from "@/features/product";
import { getRoleText } from "@/features/role";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  partner: Partner;
  roles: string[];
  scopes: Namespace[];
  namespaces: Namespace[];
  products: Product[];
  selectedProducts: string[];
}

const useHook = ({
  partner,
  roles,
  scopes,
  namespaces,
  products,
  selectedProducts,
}: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const roleOptions = useMemo(
    () =>
      roles.map((role) => ({
        label: getRoleText(role),
        value: role,
      })),
    [roles],
  );
  const scopeOptions = useMemo(
    () =>
      scopes.map((scope) => ({
        label: scope.name,
        value: scope.key,
      })),
    [scopes],
  );
  const namespaceOptions = useMemo(
    () =>
      namespaces.map((namespace) => ({
        label: namespace.name,
        value: namespace.key,
      })),
    [namespaces],
  );
  const productOptions = useMemo(() => {
    const ids = lodash.uniqBy(products, "id").map((product) => ({
      id: product.id,
      name: product.name,
    }));
    return ids.map((item) => ({
      label: item.name,
      value: item.id,
    }));
  }, [products]);

  const form = useForm<EditPartnerSchemaType>({
    resolver: zodResolver(editPartnerSchema),
    defaultValues: {
      name: partner.name,
      loginNsKey: partner.loginNsKey,
      loginEmailDomain: partner.loginEmailDomain,
      acl: {
        roles: partner.acl?.roles || [],
        namespaces: partner.acl?.namespaces || [],
      },
      products: selectedProducts,
      fullName: partner.fullName || "",
      usciCode: partner.usciCode || "",
      contactName: partner.contactName || "",
      contactNum: partner.contactNum || "",
      licensePic: partner.licensePic || "",
    },
  });

  const { handleSubmit, setError, formState } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await updqatePartnerById(partner.id, data);
    if (response.success) {
      toaster.success("合作伙伴已更新");
      router.push(routes.apps.partner.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "合作伙伴更新失败");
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
    partner,
    isLoading,
    roleOptions,
    scopeOptions,
    namespaceOptions,
    productOptions,
    formState,
  };
};

const [useEditPartner, EditPartnerProvider] = createHookedContext(useHook);
export { EditPartnerProvider, useEditPartner };
