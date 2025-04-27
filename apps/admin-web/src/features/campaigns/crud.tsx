import { ListCampaignRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { listCampaignsExtra, pal } from 'src/services';

/**
 * 获取促销列表
 * @param req 反馈促销请求参数
 * @returns [state, listCampaigns]
 */
export const useCampaignsList = (req: ListCampaignRequest = {}) => {
  const [state, listCampaigns] = useQuery(listCampaignsExtra, req);
  return [state, listCampaigns] as const;
};

/**
 * 获取促销详情
 * @param campaignId 促销ID
 * @returns
 */
export const useCampaign = (campaignId: string) => {
  const [state, getCampaign] = useQuery(pal.getCampaign, { campaignId });
  return [state, getCampaign] as const;
};

/**
 * Api Error
 */
export const campaignApiErrorMap: { [key: string]: { [key: string]: string } } = {};
