import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";
import { BatchComplianceCheckData } from "@repo/shared-module/compliance/types";
import { Job } from "bull";

import {
  ACTION_COMPLIANCE_CHECK_USER,
  JOB_COMPLIANCE_CHECK_USER,
} from "src/config/constants";

import { UserComplianceService } from "./user-compliance.service";

@Injectable()
@Processor(JOB_COMPLIANCE_CHECK_USER)
export class UserComplianceProcessor {
  private readonly logger = new Logger(UserComplianceProcessor.name);

  constructor(private readonly userComplianceService: UserComplianceService) {}

  @Process({ name: ACTION_COMPLIANCE_CHECK_USER, concurrency: 5 })
  async processUserCompliance(job: Job<BatchComplianceCheckData>) {
    const { windowId, tasks } = job.data;
    this.logger.log(
      `Processing ${tasks.length} user compliance check tasks (window: ${windowId})`,
    );

    try {
      await this.userComplianceService.processBatchTasks(tasks, windowId);
      this.logger.log(
        `Successfully processed ${tasks.length} user tasks (window: ${windowId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process user compliance tasks (window: ${windowId}):`,
        error,
      );
      throw error;
    }
  }
}
