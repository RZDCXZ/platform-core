import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListTunedLlmQuery, listTunedLlm } from "@/features/tuned-llm";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { TunedLlmModelSearchForm } from "./tuned-llm-model-search";
import { TunedLlmModelTable } from "./tuned-llm-model-table";
import { TunedLlmModelProvider } from "./use-tuned-llm-model";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "预训练大模型 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListTunedLlmQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  // 处理 id 参数：将单个字符串转为数组
  const id = searchParams.id ? [searchParams.id as string] : undefined;

  return {
    name_like: searchParams.name_like as string | undefined,
    key: searchParams.key as string | undefined,
    llm: searchParams.llm as string | undefined,
    id,
    offset,
    limit,
    sort: (sort as ListTunedLlmQuery["sort"]) || "-createAt",
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: tunedLlmModels, total } = await listTunedLlm(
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
            label: "预训练大模型",
            active: true,
          },
        ],
      }}
    >
      <TunedLlmModelProvider
        tunedLlmModels={tunedLlmModels}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={total}
      >
        <TunedLlmModelSearchForm />
        <TunedLlmModelTable />
      </TunedLlmModelProvider>
    </ContentContainer>
  );
}
