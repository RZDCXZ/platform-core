import { GeneralCampaign as BaseCampaign } from "@haivivi/pal-sdk-ts-fetch";

import { GeneralCampaign } from "./type";

export const toGeneralCampaign = (campaign: BaseCampaign): GeneralCampaign => {
  return {
    id: campaign.id,
    createAt: campaign.createAt,
    updateAt: campaign.updateAt,
    createBy: campaign.createBy,
    updateBy: campaign.updateBy,
    gtmLabels: campaign.gtmLabels,
    name: campaign.name,
    expireAt: campaign.expireAt,
    freePlan: campaign.freePlan,
  };
};
