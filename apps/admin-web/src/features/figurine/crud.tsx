import { ListFigurineRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取小塑像列表
 * @param req 小塑像列表请求参数
 * @returns [state, listFigurines]
 */
export const useFigurineList = (req: ListFigurineRequest = {}) => {
  const [state, listFigurines] = useQuery(pal.listFigurine, req);
  return [state, listFigurines] as const;
};

export const useFigurine = (figurineId: string) => {
  const [state, getFigurine] = useQuery(pal.getFigurine, { figurineId });
  return [state, getFigurine] as const;
};

/**
 * Api Error
 */
export const figurineApiErrorMap: { [key: string]: { [key: string]: string } } = {
  CHARACTER_NOT_FOUND: {
    characterId: "角色 ID不存在",
  },
};
