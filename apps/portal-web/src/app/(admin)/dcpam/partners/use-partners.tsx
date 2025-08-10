"use client";

import { type Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import type { SearchPartnerSchemaType } from "./schema";

interface HookProp {
  partners: Partner[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  partners,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchPartnerSchemaType>({
    defaultValues: {
      name_like: "",
      fullName_like: "",
      loginNsKey: "",
      loginEmailDomain: "",
      contactName: "",
      contactNum: "",
    },
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    partners,
    total,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };
