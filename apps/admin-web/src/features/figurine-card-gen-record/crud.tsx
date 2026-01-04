import { FigurineCardGenRecordStatus, ListFigurineCardGenRecordRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

export const figurineCardGenRecordStatusnUiList = [
  { value: FigurineCardGenRecordStatus.DOING, text: "DOING" },
  { value: FigurineCardGenRecordStatus.DONE, text: "DONE" },
  { value: FigurineCardGenRecordStatus.ERROR, text: "ERROR" },
];

/**
 * 获取F卡生成记录列表
 * @param req F卡生成记录列表请求参数
 * @returns [state, listFigurineCardGenRecord]
 */
export const useFigurineCardGenRecordList = (req: ListFigurineCardGenRecordRequest = {}) => {
  const [state, listFigurineCardGenRecord] = useQuery(pal.listFigurineCardGenRecord, req);
  return [state, listFigurineCardGenRecord] as const;
};

/**
 * Api Error
 */
export const figurineCardGenRecordApiErrorMap: { [key: string]: { [key: string]: string } } = {
  FIGURINE_NOT_FOUND: {
    figurineId: "未找到该小塑像 ID",
  },
};
