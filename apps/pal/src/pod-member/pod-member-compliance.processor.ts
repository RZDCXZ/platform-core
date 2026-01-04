import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";
import { BatchComplianceCheckData } from "@repo/shared-module/compliance/types";
import { Job } from "bull";

import {
  ACTION_COMPLIANCE_CHECK_POD_MEMBER,
  JOB_COMPLIANCE_CHECK_POD_MEMBER,
} from "src/config/constants";

import { PodMemberComplianceService } from "./pod-member-compliance.service";

@Injectable()
@Processor(JOB_COMPLIANCE_CHECK_POD_MEMBER)
export class PodMemberComplianceProcessor {
  private readonly logger = new Logger(PodMemberComplianceProcessor.name);

  constructor(
    private readonly podMemberComplianceService: PodMemberComplianceService,
  ) {}

  @Process({ name: ACTION_COMPLIANCE_CHECK_POD_MEMBER, concurrency: 5 })
  async processPodMemberCompliance(job: Job<BatchComplianceCheckData>) {
    const { windowId, tasks } = job.data;
    this.logger.log(
      `Processing ${tasks.length} pod member compliance check tasks (window: ${windowId})`,
    );

    try {
      await this.podMemberComplianceService.processBatchTasks(tasks, windowId);
      this.logger.log(
        `Successfully processed ${tasks.length} pod member tasks (window: ${windowId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process pod member compliance tasks (window: ${windowId}):`,
        error,
      );
      throw error;
    }
  }
}
