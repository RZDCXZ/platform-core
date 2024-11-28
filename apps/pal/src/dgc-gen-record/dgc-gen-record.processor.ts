import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { CampaignService } from 'src/campaign';
import {
  DGC_GEN_RECORD_QUEUE,
  DGC_GEN_RECORD_QUEUE_BATCH_CREATE,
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

@Processor(DGC_GEN_RECORD_QUEUE)
export class DgcGenRecordProcessor {
  constructor(
    private readonly dgcGenRecordService: DgcGenRecordService,
    private readonly campaignService: CampaignService,
    private readonly deviceGiftCardService: DeviceGiftCardService,
  ) {}

  @Process(DGC_GEN_RECORD_QUEUE_BATCH_CREATE)
  async handleCreateDgc(job: Job) {
    const recordId = job.data;
    const record = await this.dgcGenRecordService.get(recordId);

    try {
      const campaign = await this.campaignService.get(record.campaign?.id);

      if (!campaign) {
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
          console.error(error);
        }
      }

      record.status = DgcGenRecordStatus.DONE;
    } catch (error) {
      console.error(error);
      record.status = DgcGenRecordStatus.ERROR;
    } finally {
      await record.save();
    }
  }
}
