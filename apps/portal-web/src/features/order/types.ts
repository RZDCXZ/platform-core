import { Plan, PlanChannel } from "../plan";

export type OrderStatus = "CREATED" | "UNPAID" | "COMPLETED" | "CANCELLED";

export interface Order {
  channel: PlanChannel;
  status: OrderStatus;
  uid: string;
  userScope?: string;
  plan: Plan;
  purchaseAt?: Date;
  externalId?: string;
  description?: string;
  planId: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
