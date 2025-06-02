import { Process, Processor } from "@nestjs/bull";
import { Job } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_FIGURINE_CARD_GEN_RECORD,
  JOB_FIGURINE_CARD_GEN_RECORD,
} from "src/config/constants";
import { FigurineService } from "src/figurine";
import { FigurineCardService } from "src/figurine-card/figurine-card.service";

import { FigurineCardGenRecordStatus } from ".";
import { FigurineCardGenRecordService } from "./figurine-card-gen-record.service";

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

@Processor(JOB_FIGURINE_CARD_GEN_RECORD)
export class FigurineCardGenRecordProcessor {
  constructor(
    private readonly figurineCardGenRecordService: FigurineCardGenRecordService,
    private readonly figurineCardService: FigurineCardService,
    private readonly figurineService: FigurineService,
  ) {}

  @Process(ACTION_FIGURINE_CARD_GEN_RECORD)
  async handleCreateFigurineCard(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    const recordId = job.data;
    const record = await this.figurineCardGenRecordService.get(recordId);

    try {
      job.log("job started");
      const figurine = await this.figurineService.get(record.figurine.id);

      if (!figurine) {
        job.log(`figurine not found: ${record.figurine.id}`);
        record.status = FigurineCardGenRecordStatus.ERROR;
        await record.save();
        return;
      }

      let count = record.quantity;

      while (count > 0) {
        try {
          await this.figurineCardService.generate(record.createBy, {
            figurine: figurine.id,
            code: `FIG${generateCode(12)}`,
            genRecordId: record.id,
          });
          count--;
        } catch (error) {
          job.log(`Generate figurine card error: ${error}`);
          console.error(error);
        }
      }

      record.status = FigurineCardGenRecordStatus.DONE;
      job.log("job finished");
    } catch (error) {
      result.success = false;
      result.message = (error as any).message;
      console.error(error);
      record.status = FigurineCardGenRecordStatus.ERROR;
    } finally {
      await record.save();
    }
    return result;
  }
}
