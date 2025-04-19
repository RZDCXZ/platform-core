"use client";

import { currencyHelper } from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import { Card, CardBody } from "@repo/ui/cards";
import { ArrowDown, ArrowUp } from "@repo/ui/icons";

import type { IEcommerceDashboardCounter } from "@/app/(admin)/dashboard/ecommerce-types";
import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";

function SingleCounter({ counter }: { counter: IEcommerceDashboardCounter }) {
  const {
    // icon: Icon,
    title,
    amount,
    changes,
    inMoney,
    changesAmount,
  } = counter;

  return (
    <Card bordered={false} className="bg-base-100 shadow">
      <CardBody className="gap-2">
        <div className="flex items-start justify-between gap-2 text-sm">
          <div>
            <p className="font-medium text-base-content/70">{title}</p>
            <div className="mt-4 flex items-center gap-2">
              <h5 className="inline text-2xl/none font-semibold">
                {inMoney ? currencyHelper.sign : null}
                {amount}
              </h5>
              {changes > 0 ? (
                <Badge
                  className="gap-1 border-0 bg-success/10 py-3 text-xs font-semibold text-success"
                  size="sm"
                >
                  <ArrowUp size={14} />
                  {changes}%
                </Badge>
              ) : (
                <Badge
                  className="gap-1 border-0 bg-error/10 py-3 text-xs font-semibold text-error"
                  size="sm"
                >
                  <ArrowDown size={14} />
                  {-changes}%
                </Badge>
              )}
            </div>
          </div>
          <div className="rounded bg-base-200 p-2">
            {/* <Icon className="text-base-content/80" size={20} /> */}
          </div>
        </div>

        <p className="text-sm font-medium">
          <span className={changes > 0 ? "text-success" : "text-error"}>
            {changes > 0 ? "+" : "-"}
            {inMoney ? currencyHelper.sign : null}
            {Math.abs(changesAmount)}
          </span>
          <span className="ms-1.5 text-base-content/60">than past week</span>
        </p>
      </CardBody>
    </Card>
  );
}

function DashboardCounterWidget() {
  const { counters } = useEcommerceDashboard();
  return (
    <>
      {counters.map((counter, index) => (
        <SingleCounter counter={counter} key={`${index + 1}`} />
      ))}
    </>
  );
}

export { DashboardCounterWidget };
