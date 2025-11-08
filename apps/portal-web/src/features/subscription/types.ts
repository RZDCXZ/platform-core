import { Plan, PlanChannel } from "../plan";

export interface Subscription {
  status: SubscriptionStatus;
  channel: PlanChannel;
  uid: string;
  userScope?: string;
  plan: Plan;
  nextRenewAt?: Date;
  renewCount?: number;
  maximumRenewCount?: number;
  paidTotal?: string;
  description?: string;
  externalId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
export type SubscriptionStatus = "CREATED" | "VALID" | "CANCELLED";
