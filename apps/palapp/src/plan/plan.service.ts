import {
  ListPlansRequest,
  CoreAPIClient as PalCoreAPIClient,
  PlanPeriod,
  PlanType,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListPlanQuery } from './dto/list-plan.dto';
import { PalAppPlan } from './entities/plan.entity';

export type ListPlanResult = {
  list: PalAppPlan[];
  count: number;
};

@Injectable()
export class PlanService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(query: PalAppListPlanQuery): Promise<ListPlanResult> {
    const { type, period, ...rest } = query;
    const res = await this.palClient.listPlans({
      ...rest,
      ...(type && { type: PlanType[type] }),
      ...(period && { period: PlanPeriod[period] }),
    } as ListPlansRequest);
    const list = res.data.map((plan) => PalAppPlan.transToInstance(plan));
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppPlan> {
    const res = await this.palClient.getPlan({
      planId: id,
    });
    return PalAppPlan.transToInstance(res.data);
  }
}
