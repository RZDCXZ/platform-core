import { Process, Processor } from "@nestjs/bull";
import { forwardRef, Inject } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { Job } from "bull";

import { AchievementProgressService } from "src/achievement-progress";
import { JobResult } from "src/common/job-result";
import {
  ACTION_PUBLISH_MSG_FOLLOW_UP,
  JOB_PUBLISH_MSG_FOLLOW_UP,
} from "src/config/constants";
import { InboxMessageService } from "src/inbox-message";
import { ReportService } from "src/report";
import { UserService } from "src/user";

import {
  MessageResourceType,
  MessageType,
  PublishMessage,
  PublishMessageStatus,
} from "./entities/publish-message.entity";
import { PublishMessageService } from "./publish-message.service";

@Processor(JOB_PUBLISH_MSG_FOLLOW_UP)
export class PublishMessageProcessor {
  constructor(
    private readonly publishMessageService: PublishMessageService,
    @Inject(forwardRef(() => InboxMessageService))
    private readonly inboxMessageService: InboxMessageService,
    private readonly reportService: ReportService,
    private readonly achievementProgressService: AchievementProgressService,
    private readonly userService: UserService,
  ) {}

  @Process(ACTION_PUBLISH_MSG_FOLLOW_UP)
  async createNewPublishMsgFollowUpAction(
    job: Job<unknown>,
  ): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      const publishMessage = job.data as PublishMessage;
      await this.publishMessageService.updateStatus(
        publishMessage.id,
        PublishMessageStatus.DELIVERING,
      );
      await this.handleCreateInboxMessage(publishMessage);
      await this.publishMessageService.updateStatus(
        publishMessage.id,
        PublishMessageStatus.DELIVERED,
      );
      job.log("job finished");
    } catch (e) {
      job.log(`job failed: ${e}`);
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }

  async handleCreateInboxMessage(publishMessage: PublishMessage) {
    const { id, type, title, subtitle, resources } = publishMessage;
    const msgPayload = {
      publishMessage: id,
      title,
      subtitle,
      type,
    };

    let uids: string[] = [];
    switch (type) {
      case MessageType.VD_REPORT_CREATED:
        const reportIds = resources
          .filter((r) => r.type === MessageResourceType.REPORT)
          .map((r) => r.id);
        const reports = await this.reportService.getMany(reportIds);
        uids = reports.map((r) => r.uid);
        break;
      case MessageType.VD_ACHIEVEMENT_CREATED:
        const achievementProgressIds = resources
          .filter((r) => r.type === MessageResourceType.ACHIEVEMENT)
          .map((r) => r.id);
        const achievementProgresses =
          await this.achievementProgressService.getMany(achievementProgressIds);
        uids = achievementProgresses.map((r) => r.uid);
        break;
      default:
        // get uids from all users
        const users = await this.userService.list({});
        uids = users.list.map((u) => u.id);
        break;
    }
    for (const uidBatch of lodash.chunk(uids, 100)) {
      const payload = uidBatch.map((uid) => ({
        uid,
        ...msgPayload,
      }));
      await this.inboxMessageService.createMany(payload);
    }
  }
}
