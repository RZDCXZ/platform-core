import { getPlan, listPlans, ListPlansData } from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListPlanQuery } from "./dto/list-plan.dto";
import { PalAppPlan } from "./entities/plan.entity";

export type ListPlanResult = {
  list: PalAppPlan[];
  count?: number;
};

@Injectable()
export class PlanService {
  async list(query: PalAppListPlanQuery): Promise<ListPlanResult> {
    const { type, period, ...rest } = query;
    const res = await listPlans({
      query: {
        ...rest,
        ...(type && { type: type }),
        ...(period && { period: period }),
      },
    } as ListPlansData);
    const list = res.data.map((plan) => PalAppPlan.transToInstance(plan));
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async get(id: string): Promise<PalAppPlan> {
    const res = await getPlan({
      path: {
        planId: id,
      },
    });
    return PalAppPlan.transToInstance(res.data);
  }
}
