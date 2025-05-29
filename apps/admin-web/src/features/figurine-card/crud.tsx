import { ListFigurineCardRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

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

/**
 * Api Error
 */
export const figurineCardApiErrorMap: { [key: string]: { [key: string]: string } } = {};
