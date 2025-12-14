import { PartialType } from "@nestjs/swagger";

import { CreateGeneralCampaignDto } from "./create-general-campaign.dto";

export class UpdateGeneralCampaignDto extends PartialType(
  CreateGeneralCampaignDto,
) {}
