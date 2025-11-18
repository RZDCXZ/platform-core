import { upsertRecipient } from "@haivivi/push-sdk-ts-fetch";
import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Job, Queue } from "bull";

import { JobResult } from "src/common";
import {
  JOB_SYNC_RECIPIENT,
  ACTION_SYNC_RECIPIENT,
} from "src/config/constants";

@Processor(JOB_SYNC_RECIPIENT)
export class SyncRecipientProcessor {
  constructor(
    @InjectQueue(JOB_SYNC_RECIPIENT)
    private readonly syncRecipientQueue: Queue,
  ) {}

  @Process(ACTION_SYNC_RECIPIENT)
  async syncRecipientAction(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const { projectId, recipients } = job.data;

    try {
      for (const recipient of recipients) {
        await upsertRecipient({
          body: {
            userId: recipient.id,
            projectId: projectId,
            email: recipient.email ? recipient.email : null,
            phone: recipient.phone ? recipient.phone : null,
            lang: recipient.lang ? recipient.lang : null,
          },
        });
      }
      job.log("sync recipient finished");
    } catch (error) {
      job.log(`sync recipient error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
    }
    return result;
  }
}
