import { ListMarkdownContentsRequest } from "@haivivi/pms-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pms } from "src/services";

// 获取文档列表
export const useMarkDownDocument = (req: ListMarkdownContentsRequest = {}) => {
  const [state, getDocumentList] = useQuery(pms.listMarkdownContents, req);
  return [state, getDocumentList] as const;
};

// 获取单个文档内容
export const useGetMarkDownDocument = () => {
  const [state, getDocument] = useQuery(pms.getMarkdownContent);
  return [state, getDocument] as const;
};
