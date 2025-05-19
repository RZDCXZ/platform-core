import { lodash } from "@repo/ts-utils/lodash";
import { useMemo } from "react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import type { SnInfo } from "@/features/sn";
import { formatBatchDate } from "@/lib/date";

import { ContentCard } from "./content.card";

function SnCard({ snInfo }: { snInfo?: SnInfo }) {
  const batchDays = useMemo(() => {
    if (snInfo?.year && snInfo.week) {
      return formatBatchDate(snInfo.year, snInfo.week);
    }

    return [];
  }, [snInfo?.year, snInfo?.week]);

  return (
    <ContentCard>
      <Description>
        <DescriptionTitle title="序列号信息" />
        {snInfo ? (
          <DescriptionContent>
            <DescriptionItem label="制造商">
              {snInfo.mfrNo || "-"}
            </DescriptionItem>
            <DescriptionItem label="销售渠道">
              {snInfo.sellerNo || "-"}
            </DescriptionItem>
            <DescriptionItem label="系列/模型">
              {snInfo.seriesNo || "-"}
            </DescriptionItem>
            <DescriptionItem label="批次">{`${snInfo.year}${lodash.padStart(snInfo.week.toString(), 2, "0")} (${batchDays[0] || ""}-${batchDays[1] || "-"})`}</DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { SnCard };
