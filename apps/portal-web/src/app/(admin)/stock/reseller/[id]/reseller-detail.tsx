import { ymdhms } from "@repo/ts-utils/helpers";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Card, CardContent } from "@/components/ui/card";
import type { Reseller } from "@/features/reseller";

function ResellerDetail({ reseller }: { reseller: Reseller }) {
  return (
    <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
      <CardContent className="gap-6! !grid lg:grid-cols-1">
        <Description>
          <DescriptionContent className="lg:grid-cols-1">
            <DescriptionItem key="1" label="经销商 ID:">
              {reseller.id || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="最近出库数量:">
              {reseller.lastOutboundQty || "--"}
            </DescriptionItem>
            <DescriptionItem key="3" label="最近出库时间:">
              {ymdhms(reseller.lastOutboundAt ?? "--")}
            </DescriptionItem>
            <DescriptionItem key="4" label="总出库数量:">
              {reseller.totalOutboundQty || "--"}
            </DescriptionItem>
            <DescriptionItem key="5" label="描述:">
              {reseller.description || "--"}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

export { ResellerDetail };
