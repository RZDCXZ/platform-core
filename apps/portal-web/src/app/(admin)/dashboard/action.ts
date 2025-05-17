"use server";

import { dummyEcommerceDashboardData } from "@/app/(admin)/dashboard/ecommerce";
import { makeAction } from "@/lib/action";

export const getEcommerceDashboardData = makeAction(() => ({
  counters: dummyEcommerceDashboardData.getCounters(),
  orders: dummyEcommerceDashboardData.getOrders(),
  recentMessages: dummyEcommerceDashboardData.getRecentMessages(),
  overviewStats: dummyEcommerceDashboardData.getOverviewStats(),
  topCountries: dummyEcommerceDashboardData.getTopCountries(),
  customerInteractions: dummyEcommerceDashboardData.getInteractions(),
}));
