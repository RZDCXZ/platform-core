"use client";

import { Feedback } from "@/features/feedback/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAbuseReportSchema, SearchAbuseReportSchemaType } from "./schema";

interface HookProp {
  abuseReports: Feedback[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  abuseReports,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchAbuseReportSchemaType>({
    defaultValues: {
      uid: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchAbuseReportSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    abuseReports,
    total,
  };
};

const [useAbuseReport, AbuseReportProvider] = createHookedContext(useHook);
export { AbuseReportProvider, useAbuseReport };

