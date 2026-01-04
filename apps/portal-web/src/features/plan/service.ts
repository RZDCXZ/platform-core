"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toPlan } from "./dto";
import { CreatePlanDto, ListPlansQuery, Plan, UpdatePlanDto } from "./type";

export async function getPlan(id: string): Promise<Plan> {
  const res = await pal.getPlan({ path: { planId: id } });
  return toPlan(res.data);
}

export async function listPlans(
  query: ListPlansQuery = {},
): Promise<IResponsePaginated<Plan>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listPlans({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toPlan),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createPlan(dto: CreatePlanDto): Promise<Plan> {
  const res = await pal.createPlan({
    body: dto,
  });
  return toPlan(res.data);
}

export async function updatePlan(
  id: string,
  dto: UpdatePlanDto,
): Promise<Plan> {
  const res = await pal.updatePlan({
    path: { planId: id },
    body: dto,
  });
  return toPlan(res.data);
}

export async function deletePlan(planId: string): Promise<void> {
  await pal.deletePlan({
    path: { planId },
  });
}
