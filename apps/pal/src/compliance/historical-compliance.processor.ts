import { Process, Processor } from "@nestjs/bull";
import { Injectable, Logger } from "@nestjs/common";

import {
  ACTION_HISTORICAL_COMPLIANCE_CHECK,
  JOB_HISTORICAL_COMPLIANCE_CHECK,
} from "src/config/constants";

import {
  HistoricalComplianceService,
} from "./historical-compliance.service";

@Injectable()
@Processor(JOB_HISTORICAL_COMPLIANCE_CHECK)
export class HistoricalComplianceProcessor {
  private readonly logger = new Logger(HistoricalComplianceProcessor.name);

  constructor(
    private readonly historicalComplianceService: HistoricalComplianceService
  ) {}

  @Process({ name: ACTION_HISTORICAL_COMPLIANCE_CHECK, concurrency: 2 })
  async processHistoricalComplianceCheck() {

    try {
      await this.historicalComplianceService.historicalComplianceCheck();
      this.logger.log("completed successfully");
    } catch (error) {
      this.logger.error("Failed to process main task:", error);
      throw error;
    }
  }
}
