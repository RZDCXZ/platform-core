import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";
import { BatchComplianceCheckData } from "@repo/shared-module/compliance/types";
import { Job } from "bull";

import {
  ACTION_COMPLIANCE_CHECK_DEVICE_LOG,
  JOB_COMPLIANCE_CHECK_DEVICE_LOG,
} from "src/config/constants";

import { DeviceLogComplianceService } from "./device-log-compliance.service";

@Injectable()
@Processor(JOB_COMPLIANCE_CHECK_DEVICE_LOG)
export class DeviceLogComplianceProcessor {
  private readonly logger = new Logger(DeviceLogComplianceProcessor.name);

  constructor(
    private readonly deviceLogComplianceService: DeviceLogComplianceService,
  ) {}

  @Process({ name: ACTION_COMPLIANCE_CHECK_DEVICE_LOG, concurrency: 5 })
  async processDeviceLogCompliance(job: Job<BatchComplianceCheckData>) {
    const { windowId, tasks } = job.data;
    this.logger.log(
      `Processing ${tasks.length} device log compliance check tasks (window: ${windowId})`,
    );

    try {
      await this.deviceLogComplianceService.processBatchTasks(tasks, windowId);
      this.logger.log(
        `Successfully processed ${tasks.length} device log tasks (window: ${windowId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process device log compliance tasks (window: ${windowId}):`,
        error,
      );
      throw error;
    }
  }
}
