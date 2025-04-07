import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { CampaignService } from 'src/campaign';
import { JobResult } from 'src/common/job-result';
import {
  JOB_DGC_GEN_RECORD,
  ACTION_DGC_GEN_RECORD,
} from 'src/config/constants';
import { DeviceGiftCardService } from 'src/device-gift-card';

import { DgcGenRecordService } from './dgc-gen-record.service';
import { DgcGenRecordStatus } from './entities/dgc-gen-record.entity';

const generateCode = (length = 12, timeLength = 4) => {
  const set = '3456789ABCDEFGHJKMNPQRSTUVWXY';
  const setLen = set.length;

  const now = Date.now().toString();

  let code = '';

  for (let j = 0; j < length - timeLength; j++) {
    const p = Math.floor(Math.random() * setLen);
    code += set[p];
  }

  code += now
    .substring(now.length - timeLength)
    .replace(/[012]/g, set[Math.floor(Math.random() * setLen)]);

  return code;
};

@Processor(JOB_DGC_GEN_RECORD)
export class DgcGenRecordProcessor {
  constructor(
    private readonly dgcGenRecordService: DgcGenRecordService,
    private readonly campaignService: CampaignService,
    private readonly deviceGiftCardService: DeviceGiftCardService,
  ) {}

  @Process(ACTION_DGC_GEN_RECORD)
  async handleCreateDgc(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: 'ok',
    };
    const recordId = job.data;
    const record = await this.dgcGenRecordService.get(recordId);

    try {
      job.log('job started');
      const campaign = await this.campaignService.get(record.campaign?.id);

      if (!campaign) {
        job.log(`campaign not found: ${record.campaign?.id}`);
        record.status = DgcGenRecordStatus.ERROR;
        await record.save();
        return;
      }

      let count = record.quantity;

      while (count > 0) {
        try {
          await this.deviceGiftCardService.createByGen({
            campaignId: campaign.id,
            tags: record?.tags,
            code: `DGC${generateCode(12)}`,
            genRecordId: record.id,
            expireAt: campaign.expireAt,
          });
          count--;
        } catch (error) {
          job.log(`createByGen error: ${error}`);
          console.error(error);
        }
      }

      record.status = DgcGenRecordStatus.DONE;
      job.log('job finished');
    } catch (error) {
      result.success = false;
      result.message = (error as any).message;
      console.error(error);
      record.status = DgcGenRecordStatus.ERROR;
    } finally {
      await record.save();
    }
    return result;
  }
}
