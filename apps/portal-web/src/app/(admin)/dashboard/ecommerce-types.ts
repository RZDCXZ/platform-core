import type { LucideIcon } from "@repo/ui/icons";

export interface IEcommerceDashboardRevenueStat {
  amount: number;
  percent: number;
  series: IEcommerceDashboardRevenueSeries[];
}

interface IEcommerceDashboardRevenueSeries {
  date: Date;
  orders: number;
  revenues: number;
}

export interface IEcommerceDashboardUserInteraction {
  title: string;
  amount: string;
  percent: number;
}

export type IEcommerceDashboardRevenueDuration = "day" | "month" | "year";

export interface IEcommerceDashboardCounter {
  icon?: LucideIcon;
  title: string;
  amount: number;
  changes: number;
  changesAmount: number;
  inMoney: boolean;
}

export interface IEcommerceDashboardMessage {
  image: string;
  name: string;
  message: string;
  date: Date;
}

export interface IEcommerceDashboardTopCountry {
  name: string;
  orders: number;
}

export interface IEcommerceDashboardOrder {
  id: number;
  image: string;
  name: string;
  category: string;
  date: Date;
  amount: number;
  status: "delivered" | "on_going" | "cancelled";
}

export interface IEcommerceDashboardData {
  counters: IEcommerceDashboardCounter[];
  orders: IEcommerceDashboardOrder[];
  recentMessages: IEcommerceDashboardMessage[];
  overviewStats: Record<
    IEcommerceDashboardRevenueDuration,
    IEcommerceDashboardRevenueStat
  >;
  topCountries: IEcommerceDashboardTopCountry[];
  customerInteractions: IEcommerceDashboardUserInteraction[];
}
