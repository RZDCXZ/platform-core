import { lodash } from "@repo/ts-utils/lodash";

import { listAllCharacters } from "@/app/(admin)/dce/character/action";
import CharacterTab from "@/app/(admin)/dce/character/character-tab";
import { CharacterProvider } from "@/app/(admin)/dce/character/use-character";
import { PageTitle } from "@/components/page-title";
import { type ListCharactersQuery } from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import FigurineInfoDrawer from "./figurine-edit/figurine-edit-drawer";
import FigurineInfoSearchBar from "./figurine-info-search";
import { FigurineInfoTable } from "./figurine-info-table";
import { FigurineProvider } from "./use-figurine";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "小塑像信息 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function InfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const characterRes = await listAllCharacters(toQuery(searchParams));
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            active: true,
          },
          {
            label: "角色编辑",
            active: true,
          },
        ]}
        title="角色编辑"
      />

      <CharacterProvider
        characters={characterRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={characterRes.data?.total || 0}
      >
        <FigurineProvider>
          <div className="flex grow flex-col gap-y-6 overflow-hidden">
            <CharacterTab />
            <FigurineInfoSearchBar />
            <FigurineInfoTable />
            <FigurineInfoDrawer />
          </div>
        </FigurineProvider>
      </CharacterProvider>
    </div>
  );
}
