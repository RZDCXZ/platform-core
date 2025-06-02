import { ListUserFigurineTokensRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取F卡管理列表
 * @param req F卡管理列表请求参数
 * @returns [state, listUserFigurineToken]
 */
export const useUserFigurineTokenList = (req: ListUserFigurineTokensRequest = {}) => {
  const [state, listUserFigurineToken] = useQuery(pal.listUserFigurineTokens, req);
  return [state, listUserFigurineToken] as const;
};

export const useUserFigurineToken = (userFigurineTokenId: string) => {
  const [state, getUserFigurineToken] = useQuery(pal.getUserFigurineToken, { userFigurineTokenId });
  return [state, getUserFigurineToken] as const;
};

export const BooleanUiList = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];

/**
 * Api Error
 */
export const userFigurineTokenApiErrorMap: { [key: string]: { [key: string]: string } } = {
  FIGURINE_NOT_FOUND: {
    figurineId: '小塑像 ID不存在',
  },
  USER_NOT_FOUND: {
    owner: '所属用户 ID不存在',
  },
};
