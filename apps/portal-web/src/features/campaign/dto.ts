import type { Campaign } from "./type";
import type { Campaign as BaseCampaign } from "@haivivi/pal-sdk-ts-fetch";

export function toCampaign(Campaign: BaseCampaign): Campaign {
  return {
    id: Campaign.id,
    name: Campaign.name,
    expireAt: Campaign.expireAt,
    freePlan: Campaign.freePlan,
    gtmLabels: Campaign.gtmLabels,
    createAt: Campaign.createAt,
    updateAt: Campaign.updateAt,
    createBy: Campaign.createBy,
    updateBy: Campaign.updateBy,
  };
}
