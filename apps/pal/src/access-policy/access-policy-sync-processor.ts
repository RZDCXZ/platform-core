import { Process, Processor } from '@nestjs/bull';

import { AccessPolicyScheduleService } from './access-policy.schedule.service';

@Processor('access-policy-sync-processor')
export class AccessPolicySyncProcessor {
  constructor(
    private readonly accessPolicyScheduleService: AccessPolicyScheduleService,
  ) {}

  @Process('access-policy-sync-action')
  async handleHourlyAggregation() {
    await this.accessPolicyScheduleService.syncFilterData();
  }
}
