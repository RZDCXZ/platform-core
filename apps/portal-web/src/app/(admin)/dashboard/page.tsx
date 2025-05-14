import { type Metadata } from "next";

import { PageContainer } from "@/components/page-container";

import { dummyEcommerceDashboardData } from "./ecommerce";
import { EcommerceDashboard } from "./ecommerce-dashboard";
import { EcommerceDashboardProvider } from "./use-ecommerce-dashboard";

export const metadata: Metadata = {
  title: "Dashboard - Haivivi Portal",
};

export const dynamic = "force-dynamic";

function EcommerceDashboardPage() {
  const data = {
    counters: dummyEcommerceDashboardData.getCounters(),
    orders: dummyEcommerceDashboardData.getOrders(),
    recentMessages: dummyEcommerceDashboardData.getRecentMessages(),
    overviewStats: dummyEcommerceDashboardData.getOverviewStats(),
    topCountries: dummyEcommerceDashboardData.getTopCountries(),
    customerInteractions: dummyEcommerceDashboardData.getInteractions(),
  };

  return (
    <PageContainer breadCrumbItems={[]} title="日活数据看板">
      <EcommerceDashboardProvider data={data}>
        <EcommerceDashboard />
      </EcommerceDashboardProvider>
    </PageContainer>
  );
}

export default EcommerceDashboardPage;
