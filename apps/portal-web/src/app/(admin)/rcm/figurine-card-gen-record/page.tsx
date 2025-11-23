import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listCharacters } from "@/features/character";
import { listFigurineCardGenRecords } from "@/features/figurine-card-gen-record";
import { ListFigurineCardGenRecordQuery } from "@/features/figurine-card-gen-record/types";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { FigurineCardGenRecordSearchBar } from "./figurine-card-gen-record-search";
import { FigurineCardGenRecordTable } from "./figurine-card-gen-record-table";
import { FigurineCardGenRecordProvider } from "./use-figurine-card-gen-record";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - F 卡生成记录 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
): ListFigurineCardGenRecordQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(([key]) => !/(\.start|\.end)$/.test(key)),
  );

  return {
    offset,
    limit,
    sort: "-createAt",
    ...timeParams,
    ...restParams,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: figurineCardGenRecords, total } =
    await listFigurineCardGenRecords(toQuery(searchParams));
  const characters = (await listCharacters({ limit: 1000 })).result ?? [];
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "F 卡生成记录",
            active: true,
          },
        ]}
      />
      <FigurineCardGenRecordProvider
        figurineCardGenRecords={figurineCardGenRecords}
        characters={characters}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <FigurineCardGenRecordSearchBar />
          <FigurineCardGenRecordTable />
        </div>
      </FigurineCardGenRecordProvider>
    </div>
  );
}
