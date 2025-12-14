import { Process, Processor } from "@nestjs/bull";
import { forwardRef, Inject } from "@nestjs/common";
import { Job } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_GIC_GEN_RECORD,
  JOB_GIC_GEN_RECORD,
} from "src/config/constants";
import { GeneralCampaignService } from "src/general-campaign";
import { GiftCardService } from "src/gift-card";

import { GicGenRecordStatus } from "./entities/gic-gen-record.entity";
import { GicGenRecordService } from "./gic-gen-record.service";

const generateCode = (length = 12, timeLength = 4) => {
  const set = "3456789ABCDEFGHJKMNPQRSTUVWXY";
  const setLen = set.length;

  const now = Date.now().toString();

  let code = "";

  for (let j = 0; j < length - timeLength; j++) {
    const p = Math.floor(Math.random() * setLen);
    code += set[p];
  }

  code += now
    .substring(now.length - timeLength)
    .replace(/[012]/g, set[Math.floor(Math.random() * setLen)]);

  return code;
};

@Processor(JOB_GIC_GEN_RECORD)
export class GicGenRecordProcessor {
  constructor(
    private readonly gicGenRecordService: GicGenRecordService,
    private readonly generalCampaignService: GeneralCampaignService,
    @Inject(forwardRef(() => GiftCardService))
    private readonly giftCardService: GiftCardService,
  ) {}

  @Process(ACTION_GIC_GEN_RECORD)
  async handleCreateGic(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    const recordId = job.data;
    const record = await this.gicGenRecordService.get(recordId);

    try {
      job.log("job started");
      const campaign = await this.generalCampaignService.get(
        record.generalCampaign?.id,
      );

      if (!campaign) {
        job.log(`campaign not found: ${record.generalCampaign?.id}`);
        record.status = GicGenRecordStatus.ERROR;
        await record.save();
        return;
      }

      let count = record.quantity;

      while (count > 0) {
        try {
          await this.giftCardService.createByGen({
            generalCampaign: campaign.id,
            tags: record?.tags,
            code: `GIC${generateCode(12)}`,
            genRecordId: record.id,
            expireAt: campaign.expireAt,
            deviceMfrId: record.deviceMfrId,
            deviceSellerId: record.deviceSellerId,
            week: record.week,
          });
          count--;
        } catch (error) {
          job.log(`createByGen error: ${error}`);
          console.error(error);
        }
      }

      record.status = GicGenRecordStatus.DONE;
      job.log("job finished");
    } catch (error) {
      result.success = false;
      result.message = (error as any).message;
      console.error(error);
      record.status = GicGenRecordStatus.ERROR;
    } finally {
      await record.save();
    }
    return result;
  }
}
