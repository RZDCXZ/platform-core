import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listCharacters } from "@/features/character";
import { listFigurinesCard } from "@/features/figurine-card";
import { ListFigurinesCardQuery } from "@/features/figurine-card/types";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { CreateFigurineCardDialog } from "./create-figurine-card-dialog";
import { FigurineCardSearchBar } from "./figurine-card-search";
import { FigurineCardTable } from "./figurine-card-table";
import { FigurineCardProvider } from "./use-figurine-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - F 卡管理 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListFigurinesCardQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });

  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    ...timeParams,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: figurineCards, total } = await listFigurinesCard(
    toQuery(searchParams),
  );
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
            label: "F 卡管理",
            active: true,
          },
        ]}
      />
      <FigurineCardProvider
        figurineCards={figurineCards}
        characters={characters}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <FigurineCardSearchBar />
          <FigurineCardTable />
          <CreateFigurineCardDialog />
        </div>
      </FigurineCardProvider>
    </div>
  );
}
