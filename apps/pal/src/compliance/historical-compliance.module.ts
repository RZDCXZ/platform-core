import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";

import { JOB_HISTORICAL_COMPLIANCE_CHECK } from "src/config/constants";

import { HistoricalComplianceProcessor } from "./historical-compliance.processor";
import { HistoricalComplianceService } from "./historical-compliance.service";

@Module({
  imports: [
    // 注册队列
    BullModule.registerQueue({
      name: JOB_HISTORICAL_COMPLIANCE_CHECK,
    }),
  ],
  providers: [HistoricalComplianceService, HistoricalComplianceProcessor],
  exports: [HistoricalComplianceService],
})
export class HistoricalComplianceModule {}
