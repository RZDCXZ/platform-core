import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toMarkdownContent } from "./dto";

import type {
  CreateMarkdownContentDto,
  ListMarkdownContentsQuery,
  MarkdownContent,
  UpdateMarkdownContentDto,
} from "./type";

export async function listMarkdownContents(
  query: ListMarkdownContentsQuery = {},
): Promise<IResponsePaginated<MarkdownContent>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pms.listMarkdownContents({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toMarkdownContent),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getMarkdownContent(id: string): Promise<MarkdownContent> {
  const res = await pms.getMarkdownContent({
    path: {
      markdownContentId: id,
    },
  });
  return toMarkdownContent(res.data);
}

export async function createMarkdownContent(
  markdownContent: CreateMarkdownContentDto,
): Promise<MarkdownContent> {
  const res = await pms.createMarkdownContent({
    body: markdownContent,
  });
  return toMarkdownContent(res.data);
}

export async function updateMarkdownContent(
  id: string,
  markdownContent: UpdateMarkdownContentDto,
): Promise<MarkdownContent> {
  const res = await pms.updateMarkdownContent({
    path: {
      markdownContentId: id,
    },
    body: markdownContent,
  });
  return toMarkdownContent(res.data);
}

export async function deleteMarkdownContent(id: string): Promise<void> {
  await pms.deleteMarkdownContent({
    path: {
      markdownContentId: id,
    },
  });
}
