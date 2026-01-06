import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listTags } from "@/features/tag";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { TagSearchForm } from "./tag-search-form";
import { TagTable } from "./tag-table";
import { TagProvider } from "./use-tag";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色标签 - 数字内容编辑 - Portal",
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { limit, offset } = parsePaginationParams(searchParams);

  const tagsResp = await listTags({
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  });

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
            label: "角色标签",
            active: true,
          },
        ],
      }}
    >
      <TagProvider
        tags={tagsResp.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={tagsResp.total || 0}
      >
        <TagSearchForm />
        <TagTable />
      </TagProvider>
    </ContentContainer>
  );
}
