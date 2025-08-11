import { lodash } from "@repo/ts-utils/lodash";

import {
  getPartnerScope,
  listAllCharactersWithPolicy,
} from "@/app/(admin)/dcpam/partners/[id]/characters/action";
import { CharacterTable } from "@/app/(admin)/dcpam/partners/[id]/characters/character-table";
import CharactersSearchBar from "@/app/(admin)/dcpam/partners/[id]/characters/characters.search";
import { CharactersProvider } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { PageTitle } from "@/components/page-title";
import type { ListCharacterWithResourcePolicyQuery } from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色管理 - Portal",
};
const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
): ListCharacterWithResourcePolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    scope,
  };
};

async function CharacterListPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { data: scope = "" } = await getPartnerScope(params.id);
  const charactersResp = await listAllCharactersWithPolicy(
    toQuery([params.id], searchParams),
  );
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "企业访问权限管理",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "企业列表",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "角色上下架",
            active: true,
          },
        ]}
      />
      <CharactersProvider
        characters={charactersResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partnerId={params.id}
        scope={scope}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={charactersResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CharactersSearchBar />
          <CharacterTable />
        </div>
      </CharactersProvider>
    </div>
  );
}

export default CharacterListPage;
