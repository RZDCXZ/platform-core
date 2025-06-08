import { lodash } from "@repo/ts-utils/lodash";

import {
  listAllCharacters,
  listAllSeries,
  listAllTags,
} from "@/app/(admin)/dce/character/action";
import CharacterTab from "@/app/(admin)/dce/character/character-tab";
import { CharacterProvider } from "@/app/(admin)/dce/character/use-character";
import { PageTitle } from "@/components/page-title";
import {
  CharacterTypeEnum,
  type ListCharactersQuery,
  type Tag,
} from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import BaseInfoSearchBar from "./base-info-search";
import { BaseInfoTable } from "./base-info-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "基本信息 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { tagIds } = searchParams;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    type: CharacterTypeEnum.IP,
    ...(tagIds && { tagIds: lodash.isArray(tagIds) ? tagIds : [tagIds] }),
  };
};

export default async function InfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  let tags: Tag[] = [];

  tags = (await listAllTags({})).data ?? [];

  const characterRes = await listAllCharacters(toQuery(searchParams));
  const { data: series } = await listAllSeries();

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
        series={series ?? []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        total={characterRes.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CharacterTab />
          <BaseInfoSearchBar />
          <BaseInfoTable />
        </div>
      </CharacterProvider>
    </div>
  );
}
