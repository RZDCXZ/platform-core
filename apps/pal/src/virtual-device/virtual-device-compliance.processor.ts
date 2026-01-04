import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";
import { BatchComplianceCheckData } from "@repo/shared-module/compliance/types";
import { Job } from "bull";

import {
  ACTION_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
  JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
} from "src/config/constants";

import { VirtualDeviceComplianceService } from "./virtual-device-compliance.service";

@Injectable()
@Processor(JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE)
export class VirtualDeviceComplianceProcessor {
  private readonly logger = new Logger(VirtualDeviceComplianceProcessor.name);

  constructor(
    private readonly virtualDeviceComplianceService: VirtualDeviceComplianceService,
  ) {}

  @Process({ name: ACTION_COMPLIANCE_CHECK_VIRTUAL_DEVICE, concurrency: 5 })
  async processVirtualDeviceCompliance(job: Job<BatchComplianceCheckData>) {
    const { windowId, tasks } = job.data;
    this.logger.log(
      `Processing ${tasks.length} virtual device compliance check tasks (window: ${windowId})`,
    );

    try {
      await this.virtualDeviceComplianceService.processBatchTasks(
        tasks,
        windowId,
      );
      this.logger.log(
        `Successfully processed ${tasks.length} virtual device tasks (window: ${windowId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process virtual device compliance tasks (window: ${windowId}):`,
        error,
      );
      throw error;
    }
  }
}
