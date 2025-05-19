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
    <Card>
      <CardContent className="!grid !gap-6 lg:grid-cols-1">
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
