import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import {
  ListPresetPromptQuery,
  listPresetPrompts,
} from "@/features/preset-prompt";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import PresetPromptSearchForm from "./preset-prompt-search-form";
import { PresetPromptTable } from "./preset-prompt-table";
import { PresetPromptProvider } from "./use-preset-prompt";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "预设提示词 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListPresetPromptQuery => {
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
  // 获取数据
  const { result: presetPrompts, total } = await listPresetPrompts(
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
            label: "预设提示词",
            active: true,
          },
        ],
      }}
    >
      <PresetPromptProvider
        presetPrompts={presetPrompts}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <PresetPromptSearchForm />
        <PresetPromptTable />
      </PresetPromptProvider>
    </ContentContainer>
  );
}
