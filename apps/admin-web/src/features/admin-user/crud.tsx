import { ListUsersRequest } from '@haivivi/auth-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { auth, listUsersByIds } from 'src/services';

type UseUserListOptions = {
  withExtra?: boolean;
};

/**
 * 获取用户列表
 * @param req 用户列表请求参数
 * @returns [state, listUsers]
 */
export const useUserList = (req: ListUsersRequest = {}, opts: UseUserListOptions = {}) => {
  const api = auth.listUsers;
  const [state, listUsers] = useQuery(api, req);
  return [state, listUsers] as const;
};

/**
 * 获取用户详情
 * @param req 用户详情请求参数
 * @returns
 */
export const useUser = (userId: string) => {
  const [state, getUser] = useQuery(auth.getUser, { userId });
  return [state, getUser] as const;
};

/**
 * 通过 id 数组 获取用户列表
 * @param userIds 请求参数
 * @returns [state, listUsers]
 */
export const useUserListByIds = (userIds: string[]) => {
  const [state, listUsers] = useQuery(listUsersByIds, userIds);
  return [state, listUsers] as const;
};
