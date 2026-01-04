import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";
import { BatchComplianceCheckData } from "@repo/shared-module/compliance/types";
import { Job } from "bull";

import {
  ACTION_COMPLIANCE_CHECK_POD,
  JOB_COMPLIANCE_CHECK_POD,
} from "src/config/constants";

import { PodComplianceService } from "./pod-compliance.service";

@Injectable()
@Processor(JOB_COMPLIANCE_CHECK_POD)
export class PodComplianceProcessor {
  private readonly logger = new Logger(PodComplianceProcessor.name);

  constructor(private readonly podComplianceService: PodComplianceService) {}

  @Process({ name: ACTION_COMPLIANCE_CHECK_POD, concurrency: 5 })
  async processPodCompliance(job: Job<BatchComplianceCheckData>) {
    const { windowId, tasks } = job.data;
    this.logger.log(
      `Processing ${tasks.length} pod compliance check tasks (window: ${windowId})`,
    );

    try {
      await this.podComplianceService.processBatchTasks(tasks, windowId);
      this.logger.log(
        `Successfully processed ${tasks.length} pod tasks (window: ${windowId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process pod compliance tasks (window: ${windowId}):`,
        error,
      );
      throw error;
    }
  }
}
