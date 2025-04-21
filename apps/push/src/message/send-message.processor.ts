import { Process, Processor } from "@nestjs/bull";
import dayjs from "@repo/ts-utils/dayjs";
import { Job } from "bull";

import { JobResult } from "src/common";
import { ACTION_SEND_MESSAGE, JOB_SEND_MESSAGE } from "src/config/constants";

import { SendMessageScheduleService } from "./send-message.schedule.service";

@Processor(JOB_SEND_MESSAGE)
export class SendMessageProcessor {
  constructor(
    private readonly sendMessageScheduleService: SendMessageScheduleService,
  ) {}

  @Process(ACTION_SEND_MESSAGE)
  async sendMessageAction(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const messageId = job.data;
    try {
      job.log("checkMessage started");
      const message =
        await this.sendMessageScheduleService.checkMessage(messageId);
      job.log("checkMessage finished");

      const { expiresAt } = message;
      if (expiresAt && dayjs(expiresAt).isBefore(dayjs())) {
        job.log("message has expired");
        job.log("setMessageAndDeliveryRecordExpired started");
        await this.sendMessageScheduleService.setMessageAndDeliveryRecordExpired(
          messageId,
        );
        job.log("setMessageAndDeliveryRecordExpired finished");
        return result;
      }

      job.log("sendMessage started");
      await this.sendMessageScheduleService.sendMessage(messageId, expiresAt);
      job.log("sendMessage finished");
    } catch (error) {
      job.log(`send message error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
    }
    return result;
  }
}
