import { pal } from "@/lib/sdk";

import { toPlan } from "./dto";
import { Plan } from "./type";

export async function getPlan(id: string): Promise<Plan> {
  const res = await pal.getPlan({ path: { planId: id } });
  return toPlan(res.data);
}
