"use client";

import { ArrowDown, ArrowUp } from "@repo/ui/icons";
import dynamic from "next/dynamic";

import type { IEcommerceDashboardUserInteraction } from "@/app/(admin)/dashboard/ecommerce-types";
import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { LoadingEffect } from "@/components/loading-effect";
import { Card, CardContent } from "@/components/ui/card";

const VisitorChart = dynamic(
  () => import("./visitor-chart").then((d) => d.DashboardVisitorChart),
  {
    ssr: false,
    loading: () => <LoadingEffect height={216} />,
  },
);

function CustomerInteraction({
  interaction,
}: {
  interaction: IEcommerceDashboardUserInteraction;
}) {
  const { title, amount, percent } = interaction;
  return (
    <div className="text-center">
      <p className="text-base font-medium">{title}</p>
      <p className="mt-1 text-2xl font-semibold">{amount}</p>
      <div
        className={`mt-1 inline-flex items-center gap-1 ${percent > 0 ? "text-success" : "text-error"}`}
      >
        {percent >= 0 && <ArrowUp size={16} />}
        {percent < 0 && <ArrowDown size={16} />}
        <p className="text-sm">{percent}%</p>
      </div>
    </div>
  );
}

function DashboardVisitorWidget() {
  const { customerInteractions } = useEcommerceDashboard();

  return (
    <Card className="bg-base-100">
      <CardContent className="p-0">
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="font-medium">Customer Acquisition</span>
        </div>
        <div className="border-base-content/10 mt-2 border-y py-2">
          <div className="divide-base-content/10 grid grid-cols-3 gap-5 divide-x">
            {customerInteractions.map((interaction, index) => (
              <CustomerInteraction
                interaction={interaction}
                key={`${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="overflow-hidden rounded-lg">
            <VisitorChart />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export { DashboardVisitorWidget };
