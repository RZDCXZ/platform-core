import { ListMembershipsRequest } from "@haivivi/pal-sdk-ts";
import { useEffect } from "react";

import { useApi, useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取会员列表
 *
 * @param req 会员列表请求参数
 * @returns [state, list]
 */
export const useMembershipList = (req: ListMembershipsRequest = {}) => {
  const [state, list] = useQuery(pal.listMemberships, req);
  return [state, list] as const;
};

/**
 * 获取会员信息详情
 *
 * @param req 会员详情请求参数
 * @returns
 */
export const useMembership = (membershipId: string) => {
  const [state, get] = useQuery(pal.getMembership, { membershipId });
  return [state, get] as const;
};

export const useMembershipByUid = (uid: string) => {
  const [state, post] = useApi(pal.getMembershipByUser);

  const get = () => {
    post({
      body: {
        uid,
      },
    });
  };

  useEffect(() => {
    get();
  }, [uid]);

  return [state, get] as const;
};

/**
 * Api Error
 */
export const membershipApiErrorMap: { [key: string]: { [key: string]: string } } = {};
