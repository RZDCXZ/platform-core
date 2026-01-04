import { ListFigurineCardRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取F卡管理列表
 * @param req F卡管理列表请求参数
 * @returns [state, listFigurineCard]
 */
export const useFigurineCardList = (req: ListFigurineCardRequest = {}) => {
  const [state, listFigurineCard] = useQuery(pal.listFigurineCard, req);
  return [state, listFigurineCard] as const;
};

export const useFigurineCard = (searchCriteria: string) => {
  const [state, getFigurineCard] = useQuery(pal.getFigurineCard, { searchCriteria });
  return [state, getFigurineCard] as const;
};

export const BooleanUiList = [
  { value: true, text: "是" },
  { value: false, text: "否" },
];

/**
 * Api Error
 */
export const figurineCardApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    code: "code已存在，请重新输入",
  },
  FIGURINE_CARD_CODE_INVALID: {
    code: "code不合法，不是以FIG开头",
  },
  FIGURINE_NOT_FOUND: {
    figurineId: "未找到该小塑像 ID",
  },
};
