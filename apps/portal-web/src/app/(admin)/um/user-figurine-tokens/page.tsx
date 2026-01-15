import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listCharacters } from "@/features/character";
import { listFigurines } from "@/features/figurine";
import { listUserFigurineTokens } from "@/features/user-figurine-tokens";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { toQuery } from "./helper";
import { UftSearchBar } from "./uft-search";
import { UftTable } from "./uft-table";
import { UftProvider } from "./use-uft";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "虚拟潮玩管理 - UFT - Portal",
};

async function UftPage(props: { searchParams: Promise<SearchParamsType> }) {
  const searchParams = await props.searchParams;

  // 获取数据
  const uftsResp = await listUserFigurineTokens(toQuery(searchParams));
  const [charactersResp, figurinesResp] = await Promise.all([
    listCharacters({ limit: 1000 }),
    listFigurines({ limit: 1000 }),
  ]);

  const characters = charactersResp.result ?? [];
  const figurines = figurinesResp.result ?? [];

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          { label: "虚拟潮玩管理", path: routes.apps.um.index.path },
          { label: "UFT", active: true },
        ],
      }}
    >
      <UftProvider
        ufts={uftsResp.result || []}
        total={uftsResp.total || 0}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          Array.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        characters={characters}
        figurines={figurines}
      >
        <UftSearchBar />
        <UftTable />
      </UftProvider>
    </ContentContainer>
  );
}

export default UftPage;
