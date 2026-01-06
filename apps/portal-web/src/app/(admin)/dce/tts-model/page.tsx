import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListTTSModelsQuery, listTTSModels } from "@/features/tts-model";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { TtsModelSearchForm } from "./tts-model-search-form";
import { TtsModelTable } from "./tts-model-table";
import { TtsModelProvider } from "./use-tts-model";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "声音模型 - 数字内容编辑 - Portal",
};
const toQuery = (searchParams: SearchParamsType): ListTTSModelsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;
  return {
    ...searchParams,
    offset,
    limit,
    sort: (sort as ListTTSModelsQuery["sort"]) || "-createAt",
  };
};
export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: ttsModels, total } = await listTTSModels(
    toQuery(searchParams),
  );
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "数字内容编辑",
            path: routes.apps.dce.index.path,
          },
          {
            label: "声音模型",
            active: true,
          },
        ],
      }}
    >
      <TtsModelProvider
        ttsModels={ttsModels}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={total}
      >
        <TtsModelSearchForm />
        <TtsModelTable />
      </TtsModelProvider>
    </ContentContainer>
  );
}
