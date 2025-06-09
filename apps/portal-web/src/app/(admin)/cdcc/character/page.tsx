import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import type { Character } from "@/features/character";
import type { ListCharacterWithAccessPolicyQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import {
  listCharactersWithDigitalContents,
  listAllTags,
  listAllChatTopics,
  listAllVoices,
} from "./action";
import CharacterSearchBar from "./character-search";
import { CharacterTable } from "./character-table";
import { CharactersProvider } from "./use-character";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "角色数字内容配置 - Portal",
};
const toQuery = (
  searchParams: SearchParamsType,
): ListCharacterWithAccessPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    ...(searchParams.designerName && {
      "designer.name": searchParams.designerName as string,
    }),
    ...(searchParams.animatorName && {
      "animator.name": searchParams.animatorName as string,
    }),
  };
};

async function CharacterListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const charactersResp = await listCharactersWithDigitalContents(
    toQuery(searchParams),
  );
  const { data: tags = [] } = await listAllTags({});
  const { data: chatTopics = [] } = await listAllChatTopics({});
  const { data: voices = [] } = await listAllVoices({});

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "角色数字内容配置",
            active: true,
          },
          {
            label: "角色列表",
            active: true,
          },
        ]}
        title="角色列表"
      />
      <CharactersProvider
        characters={charactersResp.data?.result as Character[]}
        chatTopics={chatTopics}
        voices={voices}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        total={charactersResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CharacterSearchBar />
          <CharacterTable />
        </div>
      </CharactersProvider>
    </div>
  );
}

export default CharacterListPage;
