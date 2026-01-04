import { ListScopesRequest } from "@haivivi/auth-sdk-ts";
import {
  ListMembershipsRequest,
  ListPaymentsRequest,
  ListSubscriptionsRequest,
  ListUsersRequest,
} from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { auth, pal } from "src/services";
import { listExpanMemberships } from "src/services/pal";

type UseUserListOptions = {
  withExtra?: boolean;
};

/**
 * 获取用户列表
 * @param req 用户列表请求参数
 * @returns [state, listUsers]
 */
export const useUserList = (req: ListUsersRequest = {}, opts: UseUserListOptions = {}) => {
  const [state, listUsers] = useQuery(pal.listUsers, req);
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
 * 获取订阅记录列表
 * @param req 支付订阅列表请求参数
 * @returns [state, listSubscriptions]
 */
export const useSubscriptionList = (req: ListSubscriptionsRequest = {}) => {
  const [state, listSubscriptions] = useQuery(pal.listSubscriptions, req);
  return [state, listSubscriptions] as const;
};

/**
 * 获取开通记录列表
 * @param req 开通记录列表请求参数
 * @returns [state, listPayments]
 */
export const usePaymentList = (req: ListPaymentsRequest = {}) => {
  const [state, listPayments] = useQuery(pal.listPayments, req);
  return [state, listPayments] as const;
};

// 获取会员列表
export const useListMemberships = (req: ListMembershipsRequest = {}) => {
  const [state, listMemberships] = useQuery(listExpanMemberships, req);
  return [state, listMemberships] as const;
};

// 获取scope下拉框数据
export const useScopeList = (req: ListScopesRequest = {}) => {
  const [state, listScopes] = useQuery(auth.listScopes, req);
  return [state, listScopes] as const;
};
